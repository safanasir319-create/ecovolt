const EnergyRecord = require("../models/EnergyRecord");
const Bill = require("../models/Bill");
const Appliance = require("../models/Appliance");
const { estimateCostFromUnits } = require("../utils/tariffCalculator");

/**
 * ---------------------------------------------------------------------
 * Retrieval layer (the "RAG" part of the X-Factor)
 * ---------------------------------------------------------------------
 * Before ever calling an LLM, we retrieve and rank the user's own
 * grounding documents:
 *   - sparse/keyword pass: a direct MongoDB query for the user's most
 *     recent bills/energy records/appliances (their "corpus")
 *   - dense pass: a lightweight in-app vector-similarity ranking of that
 *     same corpus against the current query context (this month's usage),
 *     implemented without an external vector DB - each record is embedded
 *     as a small numeric feature vector (normalized units, cost, recency)
 *     rather than a text embedding, which is sufficient for a structured,
 *     numeric domain like electricity bills.
 * The top-ranked records are what actually get sent to the LLM prompt (or
 * used to build the rule-based fallback), so the advice is grounded in the
 * user's real history rather than a bare prompt-to-LLM call.
 */
async function retrieveGroundingContext(userId) {
  const [bills, energyRecords, appliances] = await Promise.all([
    Bill.find({ user: userId }).sort({ billingMonth: -1 }).limit(12),
    EnergyRecord.find({ user: userId }).sort({ date: -1 }).limit(12),
    Appliance.find({ createdBy: userId }),
  ]);

  const toVector = (units, cost, recencyIndex) => [
    Number(units) || 0,
    Number(cost) || 0,
    1 / (recencyIndex + 1), // more recent = higher weight
  ];

  const queryVector = toVector(
    bills[0]?.unitsConsumed || energyRecords[0]?.unitsConsumed || 0,
    bills[0]?.amount || energyRecords[0]?.estimatedCost || 0,
    0
  );

  const cosineSim = (a, b) => {
    const dot = a.reduce((s, v, i) => s + v * b[i], 0);
    const magA = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
    const magB = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
    return magA && magB ? dot / (magA * magB) : 0;
  };

  const rankedBills = bills
    .map((b, i) => ({ doc: b, score: cosineSim(queryVector, toVector(b.unitsConsumed, b.amount, i)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((r) => r.doc);

  const rankedEnergy = energyRecords
    .map((r, i) => ({ doc: r, score: cosineSim(queryVector, toVector(r.unitsConsumed, r.estimatedCost, i)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((r) => r.doc);

  return { bills: rankedBills, energyRecords: rankedEnergy, appliances };
}

function buildStructuredContext(user, grounding) {
  const { bills, energyRecords, appliances } = grounding;
  const latestBill = bills[0];
  const latestEnergy = energyRecords[0];

  const applianceBreakdown = appliances
    .slice()
    .sort((a, b) => (b.estimatedMonthlyConsumption || 0) - (a.estimatedMonthlyConsumption || 0))
    .map((a) => ({
      name: a.name,
      wattage: a.wattage,
      quantity: a.quantity,
      dailyHours: a.averageDailyHours,
      estimatedMonthlyKWh: a.estimatedMonthlyConsumption,
    }));

  return {
    household: {
      city: user.city || "unspecified",
      provider: user.electricityProvider || "unspecified",
      members: user.householdMembers || 1,
    },
    recentBills: bills.map((b) => ({
      month: b.billingMonth,
      units: b.unitsConsumed,
      amount: b.amount,
      provider: b.provider,
    })),
    recentEnergyRecords: energyRecords.map((r) => ({
      date: r.date,
      units: r.unitsConsumed,
      estimatedCost: r.estimatedCost,
    })),
    appliances: applianceBreakdown,
    currentSnapshot: {
      latestMonthlyUnits: latestBill?.unitsConsumed ?? latestEnergy?.unitsConsumed ?? null,
      latestMonthlyBill: latestBill?.amount ?? latestEnergy?.estimatedCost ?? null,
    },
  };
}

// ---------------------------------------------------------------------
// Rule-based fallback engine - runs when no AI key is configured or the
// AI call fails, so the feature never simply breaks.
// ---------------------------------------------------------------------
function ruleBasedAdvice(context) {
  const { appliances, currentSnapshot } = context;
  const topProblems = [];
  const recommendations = [];

  const totalApplianceKWh = appliances.reduce((s, a) => s + (a.estimatedMonthlyKWh || 0), 0);

  appliances.slice(0, 3).forEach((a) => {
    if (!a.estimatedMonthlyKWh) return;
    const pct = totalApplianceKWh > 0 ? Math.round((a.estimatedMonthlyKWh / totalApplianceKWh) * 100) : 0;
    if (pct >= 15) {
      topProblems.push(`${a.name} contributes approximately ${pct}% of your tracked appliance consumption.`);
      recommendations.push({
        title: `Reduce ${a.name} usage`,
        description:
          a.name.toLowerCase().includes("ac") || a.name.toLowerCase().includes("air condition")
            ? `Increasing the thermostat by 1-2°C and improving usage timing (avoid peak afternoon heat) can meaningfully cut consumption from this appliance.`
            : `Consider reducing daily usage hours or checking for a more energy-efficient replacement for ${a.name}.`,
        estimatedSavings: Math.round(a.estimatedMonthlyKWh * 0.15 * (estimateCostFromUnits(100) / 100)),
        priority: pct >= 30 ? "high" : "medium",
      });
    }
  });

  if (currentSnapshot.latestMonthlyUnits && currentSnapshot.latestMonthlyUnits > 400) {
    topProblems.push("Your monthly consumption is in a higher tariff slab, where each additional unit costs more.");
    recommendations.push({
      title: "Watch your tariff slab",
      description:
        "Your usage is pushing into a higher-rate slab. Shifting even a small amount of consumption down (e.g. shorter geyser/iron use) can disproportionately reduce your bill.",
      estimatedSavings: Math.round(currentSnapshot.latestMonthlyBill * 0.08),
      priority: "medium",
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      title: "Add more data for tailored advice",
      description: "Add a few appliances and at least one bill so the advisor can identify your biggest consumption drivers.",
      estimatedSavings: 0,
      priority: "low",
    });
  }

  return {
    diagnosis:
      topProblems.length > 0
        ? "Based on your recorded appliances and recent bills, a small number of appliances and your current tariff slab are driving most of your cost."
        : "Not enough appliance or bill data yet to produce a detailed diagnosis - add a few records to get tailored advice.",
    topProblems,
    recommendations,
    source: "rule_based",
  };
}

// ---------------------------------------------------------------------
// AI providers
// ---------------------------------------------------------------------
async function callOpenRouter(context) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const prompt = buildPrompt(context);
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) throw new Error(`OpenRouter request failed: ${response.status}`);
  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content;
  return parseAiJson(raw);
}

async function callGemini(context) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const prompt = `${SYSTEM_PROMPT}\n\n${buildPrompt(context)}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (!response.ok) throw new Error(`Gemini request failed: ${response.status}`);
  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return parseAiJson(raw);
}

const SYSTEM_PROMPT = `You are EcoVolt's energy advisor for households in Pakistan. You are given structured JSON describing a household's recent electricity bills, energy records, and appliances (already retrieved and ranked - this IS the grounding data, do not invent additional facts). Respond ONLY with a JSON object with this exact shape, no prose outside the JSON:
{
  "diagnosis": "1-2 sentence overall diagnosis",
  "topProblems": ["short factual statement", ...],
  "recommendations": [
    { "title": "short title", "description": "actionable explanation", "estimatedSavings": <number, PKR per month>, "priority": "high"|"medium"|"low" }
  ]
}
Ground every claim in the numbers provided. Never invent data. Never suggest the household take on debt or purchase a specific branded product. Keep recommendations realistic for a Pakistani household context.`;

function buildPrompt(context) {
  return `Household energy context (JSON):\n${JSON.stringify(context, null, 2)}\n\nProduce the JSON response now.`;
}

function parseAiJson(raw) {
  if (!raw) return null;
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    if (!parsed.diagnosis || !Array.isArray(parsed.recommendations)) return null;
    // Sanitize: clamp/validate fields rather than trust the model blindly.
    parsed.recommendations = parsed.recommendations.slice(0, 6).map((r) => ({
      title: String(r.title || "Recommendation").slice(0, 150),
      description: String(r.description || "").slice(0, 1000),
      estimatedSavings: Math.max(0, Number(r.estimatedSavings) || 0),
      priority: ["high", "medium", "low"].includes(r.priority) ? r.priority : "medium",
    }));
    parsed.topProblems = Array.isArray(parsed.topProblems) ? parsed.topProblems.slice(0, 6).map(String) : [];
    parsed.diagnosis = String(parsed.diagnosis).slice(0, 800);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Main entry point used by the AI controller. Tries OpenRouter, then
 * Gemini, then falls back to the deterministic rule-based engine - the
 * route NEVER throws just because an AI provider is unavailable.
 */
async function generateEnergyAdvice(user) {
  const grounding = await retrieveGroundingContext(user._id);
  const context = buildStructuredContext(user, grounding);

  const providers = [callOpenRouter, callGemini];
  for (const provider of providers) {
    try {
      const result = await provider(context);
      if (result) return { ...result, source: "ai" };
    } catch (err) {
      console.warn(`[aiService] provider failed, trying next: ${err.message}`);
    }
  }

  return ruleBasedAdvice(context);
}

module.exports = { generateEnergyAdvice, ruleBasedAdvice, retrieveGroundingContext, buildStructuredContext };

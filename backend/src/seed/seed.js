require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const EnergyRecord = require("../models/EnergyRecord");
const Bill = require("../models/Bill");
const Appliance = require("../models/Appliance");
const Recommendation = require("../models/Recommendation");

/**
 * Development-only seed script. Credentials here are intentionally simple
 * and are documented as local/dev-only in the README - never use these in
 * a deployed environment. Run with `npm run seed`, or `npm run seed:destroy`
 * to wipe all seeded collections.
 */
const DEV_PASSWORD = "Passw0rd!23";

const SEED_USERS = [
  { name: "Ayesha Admin", email: "admin@ecovolt.local", role: "admin", city: "Lahore", electricityProvider: "LESCO" },
  { name: "Ali Auditor", email: "auditor@ecovolt.local", role: "auditor", city: "Karachi", electricityProvider: "K-Electric" },
  { name: "Sana User", email: "user@ecovolt.local", role: "user", city: "Islamabad", electricityProvider: "IESCO", householdMembers: 4 },
];

async function destroy() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([
    User.deleteMany({ email: { $in: SEED_USERS.map((u) => u.email) } }),
    EnergyRecord.deleteMany({}),
    Bill.deleteMany({}),
    Appliance.deleteMany({}),
    Recommendation.deleteMany({}),
  ]);
  console.log("[seed] Seeded data removed.");
  await mongoose.disconnect();
}

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("[seed] Connected. Seeding EcoVolt development data...");

  const users = {};
  for (const u of SEED_USERS) {
    let existing = await User.findOne({ email: u.email });
    if (!existing) {
      existing = await User.create({ ...u, password: DEV_PASSWORD });
      console.log(`[seed] Created ${u.role}: ${u.email}`);
    } else {
      console.log(`[seed] ${u.email} already exists, skipping creation.`);
    }
    users[u.role] = existing;
  }

  const regularUser = users.user;

  // Sample appliances
  const applianceDefs = [
    { name: "Split AC (1.5 Ton, Non-Inverter)", category: "Cooling", wattage: 1800, averageDailyHours: 6, quantity: 1 },
    { name: "Refrigerator", category: "Kitchen", wattage: 150, averageDailyHours: 24, quantity: 1 },
    { name: "Ceiling Fan", category: "Cooling", wattage: 75, averageDailyHours: 10, quantity: 4 },
    { name: "LED Bulb", category: "Lighting", wattage: 9, averageDailyHours: 6, quantity: 10 },
    { name: "Instant/Electric Geyser", category: "Water", wattage: 3000, averageDailyHours: 1, quantity: 1 },
  ];
  await Appliance.deleteMany({ createdBy: regularUser._id });
  await Appliance.insertMany(applianceDefs.map((a) => ({ ...a, createdBy: regularUser._id })));
  console.log(`[seed] Created ${applianceDefs.length} sample appliances.`);

  // Sample bills (last 5 months, gently rising trend)
  const months = [];
  const now = new Date();
  for (let i = 4; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  await Bill.deleteMany({ user: regularUser._id });
  const baseUnits = 380;
  const billDocs = months.map((month, i) => {
    const units = Math.round(baseUnits + i * 18 + (Math.random() * 20 - 10));
    const amount = Math.round(units * 42);
    return {
      user: regularUser._id,
      provider: regularUser.electricityProvider || "IESCO",
      billNumber: `IESCO-${month}-${1000 + i}`,
      billingMonth: month,
      issueDate: new Date(`${month}-05`),
      dueDate: new Date(`${month}-25`),
      previousReading: 1000 + i * baseUnits,
      currentReading: 1000 + i * baseUnits + units,
      unitsConsumed: units,
      amount,
      taxes: Math.round(amount * 0.08),
      isPaid: i < 4,
      verificationStatus: i < 3 ? "verified" : "pending",
    };
  });
  await Bill.insertMany(billDocs);
  console.log(`[seed] Created ${billDocs.length} sample bills.`);

  // Sample energy records mirroring the bills
  await EnergyRecord.deleteMany({ user: regularUser._id });
  const energyDocs = billDocs.map((b, i) => ({
    user: regularUser._id,
    date: b.issueDate,
    meterReading: b.currentReading,
    previousMeterReading: b.previousReading,
    provider: b.provider,
    notes: i === billDocs.length - 1 ? "Most recent reading" : "",
    verificationStatus: b.verificationStatus,
  }));
  await EnergyRecord.insertMany(energyDocs);
  console.log(`[seed] Created ${energyDocs.length} sample energy records.`);

  // One sample recommendation
  await Recommendation.deleteMany({ user: regularUser._id });
  await Recommendation.create({
    user: regularUser._id,
    category: "Cooling",
    title: "Raise AC thermostat by 2°C",
    description: "Your AC is your largest tracked load. Raising the thermostat from 22°C to 24°C typically cuts AC consumption noticeably with minimal comfort impact.",
    estimatedSavings: 1800,
    priority: "high",
    source: "rule_based",
  });
  console.log("[seed] Created 1 sample recommendation.");

  console.log("\n[seed] Done. Development credentials (change immediately in any non-local environment):");
  SEED_USERS.forEach((u) => console.log(`  ${u.role.padEnd(8)} ${u.email}  /  ${DEV_PASSWORD}`));

  await mongoose.disconnect();
}

const shouldDestroy = process.argv.includes("--destroy");
(shouldDestroy ? destroy() : seed()).catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});

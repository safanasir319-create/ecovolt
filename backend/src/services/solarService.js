// Configurable assumptions, shown to the user alongside every result so
// nothing here is presented as an engineering-grade calculation.
const ASSUMPTIONS = {
  panelWattage: 550, // W per panel (typical modern residential panel)
  panelAreaSqFt: 18, // sq ft per panel including mounting/spacing
  costPerKW: 150000, // PKR installed cost per kW (panels + inverter + install)
  performanceRatio: 0.75, // accounts for inverter loss, wiring, dust, temperature derating
  offsetTarget: 0.9, // design target: cover ~90% of consumption, not 100%
};

function calculateSolarAssessment({ city, monthlyUnits, roofArea, sunlightHours, monthlyBill }) {
  const units = Number(monthlyUnits);
  const roof = Number(roofArea);
  const sunHours = Number(sunlightHours);
  const bill = Number(monthlyBill);

  const dailyUnits = units / 30;
  const requiredDailyGeneration = dailyUnits * ASSUMPTIONS.offsetTarget;
  const idealSystemSizeKW = requiredDailyGeneration / (sunHours * ASSUMPTIONS.performanceRatio);

  let estimatedPanels = Math.ceil((idealSystemSizeKW * 1000) / ASSUMPTIONS.panelWattage);
  const maxPanelsByRoof = Math.floor(roof / ASSUMPTIONS.panelAreaSqFt);
  const constrainedByRoof = estimatedPanels > maxPanelsByRoof;
  if (constrainedByRoof) estimatedPanels = maxPanelsByRoof;
  estimatedPanels = Math.max(estimatedPanels, 0);

  const recommendedSystemSize = Math.round(((estimatedPanels * ASSUMPTIONS.panelWattage) / 1000) * 100) / 100;
  const actualDailyGeneration = recommendedSystemSize * sunHours * ASSUMPTIONS.performanceRatio;
  const coverageRatio = dailyUnits > 0 ? Math.min(1, actualDailyGeneration / dailyUnits) : 0;

  const estimatedCost = Math.round(recommendedSystemSize * ASSUMPTIONS.costPerKW);
  const estimatedMonthlySavings = Math.round(bill * coverageRatio);
  const estimatedAnnualSavings = estimatedMonthlySavings * 12;
  const estimatedROIYears =
    estimatedAnnualSavings > 0 ? Math.round((estimatedCost / estimatedAnnualSavings) * 10) / 10 : null;

  let suitability;
  if (coverageRatio >= 0.85 && estimatedROIYears && estimatedROIYears <= 6) suitability = "Excellent";
  else if (coverageRatio >= 0.6 && estimatedROIYears && estimatedROIYears <= 8) suitability = "Good";
  else if (coverageRatio >= 0.3) suitability = "Moderate";
  else suitability = "Low";

  const coveragePct = Math.round(coverageRatio * 100);
  const recommendation = constrainedByRoof
    ? `Your available roof area limits the system to about ${estimatedPanels} panels (${recommendedSystemSize} kW), covering roughly ${coveragePct}% of your usage. Pairing solar with efficiency improvements would help close the remaining gap.`
    : estimatedPanels === 0
    ? `Your inputs don't support a meaningful solar installation with the assumptions used here. Double-check your roof area and sunlight hours.`
    : `A ${recommendedSystemSize} kW system (about ${estimatedPanels} panels) fits your roof and should cover roughly ${coveragePct}% of your monthly usage in ${city}.`;

  return {
    assessment: {
      city,
      monthlyUnits: units,
      roofArea: roof,
      sunlightHours: sunHours,
      monthlyBill: bill,
      recommendedSystemSize,
      estimatedPanels,
      estimatedCost,
      estimatedMonthlySavings,
      estimatedAnnualSavings,
      estimatedROIYears,
      suitability,
      recommendation,
    },
    assumptions: ASSUMPTIONS,
  };
}

module.exports = { calculateSolarAssessment, ASSUMPTIONS };

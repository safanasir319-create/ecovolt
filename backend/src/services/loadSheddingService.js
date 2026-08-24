const { averageRatePerUnit } = require("../utils/tariffCalculator");

// Documented, configurable assumptions for the load-shedding calculator.
const ASSUMPTIONS = {
  backupCostMultiplier: 3, // running a generator/UPS during an outage costs roughly 3x the grid rate
  co2KgPerKWh: 0.45, // approximate emissions factor for Pakistan's grid fuel mix
  referenceUnitsForRate: 300, // units used to derive a representative per-unit rate
};

function calculateLoadSheddingImpact({ durationHours, affectedAppliances = [] }) {
  const duration = Number(durationHours);
  const totalWattage = affectedAppliances.reduce(
    (sum, a) => sum + Number(a.wattage) * (Number(a.quantity) || 1),
    0
  );

  const estimatedEnergyLoss = Math.round(((totalWattage * duration) / 1000) * 100) / 100; // kWh
  const ratePerUnit = averageRatePerUnit(ASSUMPTIONS.referenceUnitsForRate);
  const financialLoss = Math.round(estimatedEnergyLoss * ratePerUnit * ASSUMPTIONS.backupCostMultiplier);
  const environmentalImpact = Math.round(estimatedEnergyLoss * ASSUMPTIONS.co2KgPerKWh * 100) / 100;

  // Projections assume this outage is representative of a typical day -
  // clearly framed as a projection, not a measurement, in the response.
  const projectedMonthlyLoss = financialLoss * 30;
  const projectedAnnualLoss = financialLoss * 365;

  return {
    record: { estimatedEnergyLoss, financialLoss, environmentalImpact },
    projectedMonthlyLoss,
    projectedAnnualLoss,
    assumptions: { ...ASSUMPTIONS, ratePerUnit },
  };
}

module.exports = { calculateLoadSheddingImpact, ASSUMPTIONS };

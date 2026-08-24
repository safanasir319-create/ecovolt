/**
 * Simplified, documented slab-based electricity cost estimator for Pakistan.
 * Real DISCO tariffs vary by provider, season, and government-notified
 * changes, so this is intentionally a transparent estimate (not a bill
 * replica) used to auto-fill estimatedCost on energy records and to ground
 * the bill predictor / solar calculator with a realistic PKR/unit figure.
 */

// PKR per unit (kWh), ascending slabs - a reasonable approximation of a
// typical residential protected/unprotected slab structure.
const SLABS = [
  { upTo: 100, rate: 12 },
  { upTo: 200, rate: 18 },
  { upTo: 300, rate: 25 },
  { upTo: 400, rate: 32 },
  { upTo: 700, rate: 40 },
  { upTo: Infinity, rate: 55 },
];

function estimateCostFromUnits(units) {
  const safeUnits = Math.max(0, Number(units) || 0);
  let remaining = safeUnits;
  let lastCap = 0;
  let cost = 0;

  for (const slab of SLABS) {
    if (remaining <= 0) break;
    const slabSize = slab.upTo - lastCap;
    const unitsInSlab = Math.min(remaining, slabSize);
    cost += unitsInSlab * slab.rate;
    remaining -= unitsInSlab;
    lastCap = slab.upTo;
  }

  return Math.round(cost);
}

// A blended average rate, useful for reverse-estimating units from a bill
// amount (e.g. in the solar calculator) without re-deriving the full slab.
function averageRatePerUnit(units) {
  const safeUnits = Math.max(1, Number(units) || 1);
  return Math.round((estimateCostFromUnits(safeUnits) / safeUnits) * 100) / 100;
}

module.exports = { estimateCostFromUnits, averageRatePerUnit, SLABS };

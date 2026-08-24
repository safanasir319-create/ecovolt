const asyncHandler = require("express-async-handler");
const Appliance = require("../models/Appliance");
const crudFactory = require("../utils/crudFactory");
const { APPLIANCE_REFERENCE_LIBRARY } = require("../config/constants");

const base = crudFactory(Appliance, {
  ownerField: "createdBy",
  resourceName: "appliance",
  listName: "appliances",
});

// GET /api/appliances - returns the list plus computed totals/percentages,
// which the Appliance Analyzer dashboard needs and shouldn't calculate
// itself from raw data (single source of truth for the math).
const list = asyncHandler(async (req, res) => {
  const scope = req.user.role === "admin" ? {} : { createdBy: req.user._id };
  const appliances = await Appliance.find(scope).sort({ estimatedMonthlyConsumption: -1 });

  const totalMonthlyKWh = Math.round(
    appliances.reduce((sum, a) => sum + (a.estimatedMonthlyConsumption || 0), 0) * 100
  ) / 100;

  const withPercentages = appliances.map((a) => {
    const obj = a.toObject();
    obj.percentageOfTotal = totalMonthlyKWh > 0
      ? Math.round((a.estimatedMonthlyConsumption / totalMonthlyKWh) * 1000) / 10
      : 0;
    return obj;
  });

  res.json({ success: true, appliances: withPercentages, totalMonthlyKWh });
});

// GET /api/appliances/reference - the Pakistan-specific reference library
// used to pre-fill the appliance form with typical wattages.
const reference = asyncHandler(async (req, res) => {
  res.json({ success: true, reference: APPLIANCE_REFERENCE_LIBRARY });
});

module.exports = { ...base, list, reference };

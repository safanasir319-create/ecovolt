const asyncHandler = require("express-async-handler");
const AppError = require("../utils/AppError");
const LoadSheddingRecord = require("../models/LoadSheddingRecord");
const { calculateLoadSheddingImpact } = require("../services/loadSheddingService");

// POST /api/load-shedding/calculate
const calculate = asyncHandler(async (req, res) => {
  const { date, durationHours, affectedAppliances } = req.body;

  if (!date || durationHours === undefined) {
    throw new AppError("date and durationHours are required", 400);
  }
  if (Number.isNaN(Number(durationHours)) || Number(durationHours) < 0 || Number(durationHours) > 24) {
    throw new AppError("durationHours must be a number between 0 and 24", 400);
  }
  if (!Array.isArray(affectedAppliances) || affectedAppliances.length === 0) {
    throw new AppError("At least one affected appliance is required", 400);
  }
  for (const a of affectedAppliances) {
    if (!a.name || !a.wattage || Number(a.wattage) <= 0) {
      throw new AppError("Each affected appliance needs a name and a positive wattage", 400);
    }
  }

  const { record, projectedMonthlyLoss, projectedAnnualLoss, assumptions } = calculateLoadSheddingImpact({
    durationHours, affectedAppliances,
  });

  const saved = await LoadSheddingRecord.create({
    user: req.user._id,
    date,
    durationHours,
    affectedAppliances,
    ...record,
  });

  res.status(201).json({ success: true, record: saved, projectedMonthlyLoss, projectedAnnualLoss, assumptions });
});

// GET /api/load-shedding/history
const history = asyncHandler(async (req, res) => {
  const scope = req.user.role === "admin" ? {} : { user: req.user._id };
  const records = await LoadSheddingRecord.find(scope).sort({ date: -1 });
  res.json({ success: true, records });
});

module.exports = { calculate, history };

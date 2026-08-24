const asyncHandler = require("express-async-handler");
const AppError = require("../utils/AppError");
const SolarAssessment = require("../models/SolarAssessment");
const { calculateSolarAssessment } = require("../services/solarService");

// POST /api/solar/calculate - runs the calculation AND persists it to the
// user's history so it shows up on their dashboard/profile over time.
const calculate = asyncHandler(async (req, res) => {
  const { city, monthlyUnits, roofArea, sunlightHours, monthlyBill } = req.body;

  if ([city, monthlyUnits, roofArea, sunlightHours, monthlyBill].some((v) => v === undefined || v === "")) {
    throw new AppError("city, monthlyUnits, roofArea, sunlightHours, and monthlyBill are all required", 400);
  }
  if ([monthlyUnits, roofArea, sunlightHours, monthlyBill].some((v) => Number.isNaN(Number(v)) || Number(v) < 0)) {
    throw new AppError("monthlyUnits, roofArea, sunlightHours, and monthlyBill must be valid positive numbers", 400);
  }

  const { assessment, assumptions } = calculateSolarAssessment({
    city, monthlyUnits, roofArea, sunlightHours, monthlyBill,
  });

  const saved = await SolarAssessment.create({ user: req.user._id, ...assessment });
  res.status(201).json({ success: true, assessment: saved, assumptions });
});

// GET /api/solar/history
const history = asyncHandler(async (req, res) => {
  const scope = req.user.role === "admin" ? {} : { user: req.user._id };
  const assessments = await SolarAssessment.find(scope).sort({ createdAt: -1 });
  res.json({ success: true, assessments });
});

module.exports = { calculate, history };

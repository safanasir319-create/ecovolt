const asyncHandler = require("express-async-handler");
const { generateEnergyAdvice } = require("../services/aiService");

// POST /api/ai/advisor
const getAdvice = asyncHandler(async (req, res) => {
  const advice = await generateEnergyAdvice(req.user);
  res.json({ success: true, ...advice });
});

module.exports = { getAdvice };

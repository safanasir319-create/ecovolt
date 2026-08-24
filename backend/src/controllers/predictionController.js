const asyncHandler = require("express-async-handler");
const Bill = require("../models/Bill");
const { predictNextBill } = require("../services/predictionService");

// GET /api/predictions/bill
const getBillPrediction = asyncHandler(async (req, res) => {
  const scope = req.user.role === "admin" ? {} : { user: req.user._id };
  const bills = await Bill.find(scope).sort({ billingMonth: 1 });
  const prediction = predictNextBill(bills);
  res.json({ success: true, prediction, billsUsed: bills.length });
});

module.exports = { getBillPrediction };

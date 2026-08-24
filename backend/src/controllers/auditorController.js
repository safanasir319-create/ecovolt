const asyncHandler = require("express-async-handler");
const AppError = require("../utils/AppError");
const Bill = require("../models/Bill");
const EnergyRecord = require("../models/EnergyRecord");
const Recommendation = require("../models/Recommendation");
const AuditLog = require("../models/AuditLog");

const TYPE_MODEL = { bill: Bill, energy: EnergyRecord };

// GET /api/auditor/verifications - the full review queue (all users' bills
// and energy records), most recent first.
const getQueue = asyncHandler(async (req, res) => {
  const [bills, energyRecords] = await Promise.all([
    Bill.find().sort({ createdAt: -1 }).limit(100).populate("user", "name email"),
    EnergyRecord.find().sort({ createdAt: -1 }).limit(100).populate("user", "name email"),
  ]);
  res.json({ success: true, bills, energyRecords });
});

// PATCH /api/auditor/verifications/:type/:id
// Auditors may only change verificationStatus - they cannot edit the
// underlying data and cannot delete anything, matching the RBAC rules.
const updateVerification = asyncHandler(async (req, res) => {
  const { type, id } = req.params;
  const Model = TYPE_MODEL[type];
  if (!Model) throw new AppError("type must be 'bill' or 'energy'", 400);

  const { verificationStatus } = req.body;
  if (!["pending", "verified", "needs_correction"].includes(verificationStatus)) {
    throw new AppError("verificationStatus must be one of pending, verified, needs_correction", 400);
  }

  const record = await Model.findById(id);
  if (!record) throw new AppError("Record not found", 404);

  record.verificationStatus = verificationStatus;
  record.verifiedBy = req.user._id;
  await record.save();

  await AuditLog.create({
    user: req.user._id,
    action: `verify_${type}`,
    targetType: type,
    targetId: record._id,
    description: `Marked ${type} record as ${verificationStatus}`,
  });

  res.json({ success: true, record });
});

// POST /api/auditor/recommendations - auditors can create recommendations
// for a specific user based on what they observe during review.
const createRecommendation = asyncHandler(async (req, res) => {
  const { userId, category, title, description, estimatedSavings, priority } = req.body;
  if (!userId || !title || !description) {
    throw new AppError("userId, title, and description are required", 400);
  }

  const recommendation = await Recommendation.create({
    user: userId,
    category,
    title,
    description,
    estimatedSavings,
    priority,
    source: "auditor",
    createdBy: req.user._id,
  });

  await AuditLog.create({
    user: req.user._id,
    action: "create_recommendation",
    targetType: "recommendation",
    targetId: recommendation._id,
    description: `Created recommendation "${title}" for user ${userId}`,
  });

  res.status(201).json({ success: true, recommendation });
});

module.exports = { getQueue, updateVerification, createRecommendation };

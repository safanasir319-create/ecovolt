const asyncHandler = require("express-async-handler");
const AppError = require("../utils/AppError");
const User = require("../models/User");
const Bill = require("../models/Bill");
const EnergyRecord = require("../models/EnergyRecord");
const AuditLog = require("../models/AuditLog");
const { ALL_ROLES } = require("../config/constants");

// GET /api/admin/users
const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, users });
});

// POST /api/admin/users
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, city, electricityProvider, phone } = req.body;
  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }
  if (role && !ALL_ROLES.includes(role)) {
    throw new AppError(`role must be one of ${ALL_ROLES.join(", ")}`, 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError("An account with this email already exists", 409);

  const user = await User.create({ name, email, password, role, city, electricityProvider, phone });

  await AuditLog.create({
    user: req.user._id,
    action: "create_user",
    targetType: "user",
    targetId: user._id,
    description: `Created user ${email} with role ${user.role}`,
  });

  res.status(201).json({ success: true, user });
});

// PATCH /api/admin/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, name, city, electricityProvider, phone, householdMembers } = req.body;

  if (role && !ALL_ROLES.includes(role)) {
    throw new AppError(`role must be one of ${ALL_ROLES.join(", ")}`, 400);
  }
  if (role && String(req.user._id) === String(id)) {
    throw new AppError("You cannot change your own role", 400);
  }

  const updates = {};
  if (role !== undefined) updates.role = role;
  if (name !== undefined) updates.name = name;
  if (city !== undefined) updates.city = city;
  if (electricityProvider !== undefined) updates.electricityProvider = electricityProvider;
  if (phone !== undefined) updates.phone = phone;
  if (householdMembers !== undefined) updates.householdMembers = householdMembers;

  const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  if (!user) throw new AppError("User not found", 404);

  if (role) {
    await AuditLog.create({
      user: req.user._id,
      action: "update_user_role",
      targetType: "user",
      targetId: user._id,
      description: `Changed role of ${user.email} to ${role}`,
    });
  }

  res.json({ success: true, user });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (String(req.user._id) === String(id)) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError("User not found", 404);

  await AuditLog.create({
    user: req.user._id,
    action: "delete_user",
    targetType: "user",
    targetId: id,
    description: `Deleted user ${user.email}`,
  });

  res.json({ success: true, message: "User deleted" });
});

// GET /api/admin/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [
    totalUsers,
    activeUsers,
    totalAuditors,
    totalBills,
    totalEnergyRecords,
    pendingBills,
    pendingEnergy,
    avgBillAgg,
    monthlyTrendAgg,
    providerAgg,
    roleAgg,
    highestConsumingAgg,
    currentMonthAgg,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ lastLoginAt: { $gte: thirtyDaysAgo } }),
    User.countDocuments({ role: "auditor" }),
    Bill.countDocuments(),
    EnergyRecord.countDocuments(),
    Bill.countDocuments({ verificationStatus: "pending" }),
    EnergyRecord.countDocuments({ verificationStatus: "pending" }),
    Bill.aggregate([{ $group: { _id: null, avg: { $avg: "$amount" } } }]),
    Bill.aggregate([
      { $group: { _id: "$billingMonth", units: { $sum: "$unitsConsumed" }, amount: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    User.aggregate([
      { $match: { electricityProvider: { $ne: "" } } },
      { $group: { _id: "$electricityProvider", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Bill.aggregate([
      { $group: { _id: "$user", totalUnits: { $sum: "$unitsConsumed" } } },
      { $sort: { totalUnits: -1 } },
      { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "userInfo" } },
      { $unwind: "$userInfo" },
    ]),
    Bill.aggregate([
      { $match: { billingMonth: currentMonth } },
      { $group: { _id: null, units: { $sum: "$unitsConsumed" } } },
    ]),
  ]);

  res.json({
    success: true,
    analytics: {
      totalUsers,
      activeUsers,
      totalAuditors,
      totalBills,
      totalEnergyRecords,
      pendingVerifications: pendingBills + pendingEnergy,
      averageBillAmount: Math.round(avgBillAgg[0]?.avg || 0),
      currentMonthUnits: currentMonthAgg[0]?.units ?? null,
      monthlyTrend: monthlyTrendAgg.map((m) => ({ month: m._id, units: m.units, amount: m.amount })),
      usersByProvider: providerAgg.map((p) => ({ provider: p._id, count: p.count })),
      usersByRole: roleAgg.map((r) => ({ role: r._id, count: r.count })),
      highestConsumingUsers: highestConsumingAgg.map((u) => ({
        userId: u._id,
        name: u.userInfo.name,
        city: u.userInfo.city,
        totalUnits: Math.round(u.totalUnits),
      })),
    },
  });
});

// GET /api/admin/audit-logs
const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).populate("user", "name email");
  res.json({ success: true, logs });
});

module.exports = { listUsers, createUser, updateUser, deleteUser, getAnalytics, getAuditLogs };

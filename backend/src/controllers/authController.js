const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const AppError = require("../utils/AppError");

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, city, electricityProvider, householdMembers } = req.body;

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }
  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  // Role is never accepted from the public registration endpoint - every
  // self-registered account starts as "user". Role elevation only happens
  // through the admin user-management endpoints.
  const user = await User.create({
    name,
    email,
    password,
    phone,
    city,
    electricityProvider,
    householdMembers,
  });

  const token = generateToken(user._id);
  res.status(201).json({ success: true, token, user });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(user._id);
  const safeUser = user.toObject();
  delete safeUser.password;

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, token, user: safeUser });
});

// POST /api/auth/logout
// JWT auth is stateless, so logout is a client-side token removal. This
// endpoint exists for API completeness and future server-side session
// invalidation (e.g. a token blocklist) without changing the frontend contract.
const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Logged out" });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "phone", "city", "electricityProvider", "householdMembers", "themePreference"];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, user });
});

// PUT /api/auth/password
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new AppError("Current and new password are required", 400);
  }
  if (newPassword.length < 8) {
    throw new AppError("New password must be at least 8 characters long", 400);
  }

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: "Password updated" });
});

module.exports = { register, login, logout, getMe, updateProfile, updatePassword };

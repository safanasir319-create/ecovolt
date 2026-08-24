const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const AppError = require("../utils/AppError");

/**
 * Verifies the JWT on the request and attaches the CURRENT database user
 * (with the CURRENT role) to req.user. This is the sole source of truth
 * for identity/role on every subsequent middleware and controller - the
 * frontend never gets to assert who a user is or what role they have.
 */
const authenticateUser = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    throw new AppError("Not authorized - no token provided", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new AppError("Session expired - please log in again", 401);
    }
    throw new AppError("Not authorized - invalid token", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("The user attached to this token no longer exists", 401);
  }

  req.user = user;
  next();
});

/**
 * Restricts a route to one or more roles. Always used AFTER
 * authenticateUser, and always re-checks req.user.role from the database
 * record set above - never anything the client could have supplied.
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError("You do not have permission to perform this action", 403);
  }
  next();
};

const requireAdmin = requireRole("admin");
const requireAuditorOrAdmin = requireRole("auditor", "admin");

module.exports = { authenticateUser, requireRole, requireAdmin, requireAuditorOrAdmin };

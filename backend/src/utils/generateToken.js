const jwt = require("jsonwebtoken");

/**
 * Signs a JWT containing only the minimum needed to identify the user.
 * Role is NOT trusted from anywhere else - every request re-fetches the
 * user's current role from the database in the auth middleware, so a
 * stale or tampered token cannot grant elevated access.
 */
function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

module.exports = generateToken;

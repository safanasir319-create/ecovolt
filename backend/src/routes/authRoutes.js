const express = require("express");
const { register, login, logout, getMe, updateProfile, updatePassword } = require("../controllers/authController");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authenticateUser, logout);
router.get("/me", authenticateUser, getMe);
router.put("/profile", authenticateUser, updateProfile);
router.put("/password", authenticateUser, updatePassword);

module.exports = router;

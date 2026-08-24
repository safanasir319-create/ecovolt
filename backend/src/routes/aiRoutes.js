const express = require("express");
const { getAdvice } = require("../controllers/aiController");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();
router.post("/advisor", authenticateUser, getAdvice);

module.exports = router;

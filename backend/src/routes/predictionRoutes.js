const express = require("express");
const { getBillPrediction } = require("../controllers/predictionController");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();
router.get("/bill", authenticateUser, getBillPrediction);

module.exports = router;

const express = require("express");
const { getQueue, updateVerification, createRecommendation } = require("../controllers/auditorController");
const { authenticateUser, requireAuditorOrAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateUser, requireAuditorOrAdmin);

router.get("/verifications", getQueue);
router.patch("/verifications/:type/:id", updateVerification);
router.post("/recommendations", createRecommendation);

module.exports = router;

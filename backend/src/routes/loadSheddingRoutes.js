const express = require("express");
const { calculate, history } = require("../controllers/loadSheddingController");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateUser);

router.post("/calculate", calculate);
router.get("/", history);

module.exports = router;

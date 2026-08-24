const express = require("express");
const {
  listUsers, createUser, updateUser, deleteUser, getAnalytics, getAuditLogs,
} = require("../controllers/adminController");
const { authenticateUser, requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateUser, requireAdmin);

router.get("/users", listUsers);
router.post("/users", createUser);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/analytics", getAnalytics);
router.get("/audit-logs", getAuditLogs);

module.exports = router;

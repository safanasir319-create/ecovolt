const express = require("express");
const ctrl = require("../controllers/applianceController");
const { authenticateUser } = require("../middleware/auth");

const router = express.Router();
router.use(authenticateUser);

router.get("/reference", ctrl.reference);
router.get("/", ctrl.list);
router.post("/", ctrl.create);
router.get("/:id", ctrl.getOne);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;

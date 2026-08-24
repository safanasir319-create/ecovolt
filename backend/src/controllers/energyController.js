const EnergyRecord = require("../models/EnergyRecord");
const crudFactory = require("../utils/crudFactory");

// Editing/deleting resets verification back to pending so a change can't
// silently keep a stale "verified" badge.
const base = crudFactory(EnergyRecord, {
  ownerField: "user",
  resourceName: "record",
  listName: "records",
});

const update = async (req, res, next) => {
  req.body.verificationStatus = "pending";
  req.body.verifiedBy = null;
  return base.update(req, res, next);
};

module.exports = { ...base, update };

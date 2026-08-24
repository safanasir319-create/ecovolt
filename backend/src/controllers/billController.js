const asyncHandler = require("express-async-handler");
const Bill = require("../models/Bill");
const crudFactory = require("../utils/crudFactory");

const base = crudFactory(Bill, {
  ownerField: "user",
  resourceName: "bill",
  listName: "bills",
});

// GET /api/bills - supports ?search= (bill number) and ?provider=
const list = asyncHandler(async (req, res) => {
  const { search, provider } = req.query;
  const scope = req.user.role === "admin" ? {} : { user: req.user._id };
  if (search) scope.billNumber = { $regex: search, $options: "i" };
  if (provider) scope.provider = provider;

  const bills = await Bill.find(scope).sort({ billingMonth: -1, createdAt: -1 });
  res.json({ success: true, bills });
});

const update = async (req, res, next) => {
  req.body.verificationStatus = "pending";
  req.body.verifiedBy = null;
  return base.update(req, res, next);
};

module.exports = { ...base, list, update };

const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");

const getHealth = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: "EcoVolt API is running",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "not connected",
  });
});

module.exports = { getHealth };

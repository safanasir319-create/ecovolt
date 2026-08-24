const mongoose = require("mongoose");
const { ELECTRICITY_PROVIDERS } = require("../config/constants");
const { estimateCostFromUnits } = require("../utils/tariffCalculator");

const energyRecordSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: [true, "Date is required"] },
    meterReading: { type: Number, required: [true, "Current meter reading is required"], min: 0 },
    previousMeterReading: { type: Number, required: [true, "Previous meter reading is required"], min: 0 },
    unitsConsumed: { type: Number, min: 0 },
    estimatedCost: { type: Number, min: 0 },
    provider: { type: String, enum: [...ELECTRICITY_PROVIDERS, ""], default: "" },
    notes: { type: String, trim: true, maxlength: 500, default: "" },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "needs_correction"],
      default: "pending",
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

energyRecordSchema.pre("validate", function computeDerivedFields(next) {
  if (this.meterReading != null && this.previousMeterReading != null) {
    if (this.meterReading < this.previousMeterReading) {
      return next(new Error("Current meter reading cannot be less than the previous reading"));
    }
    this.unitsConsumed = Math.round((this.meterReading - this.previousMeterReading) * 100) / 100;
    this.estimatedCost = estimateCostFromUnits(this.unitsConsumed);
  }
  next();
});

energyRecordSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("EnergyRecord", energyRecordSchema);

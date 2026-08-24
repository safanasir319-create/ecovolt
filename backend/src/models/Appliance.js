const mongoose = require("mongoose");
const { APPLIANCE_CATEGORIES } = require("../config/constants");

const applianceSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Appliance name is required"], trim: true, maxlength: 100 },
    category: { type: String, enum: [...APPLIANCE_CATEGORIES, ""], default: "Other" },
    wattage: { type: Number, required: [true, "Wattage is required"], min: 1 },
    averageDailyHours: { type: Number, required: [true, "Average daily hours is required"], min: 0, max: 24 },
    quantity: { type: Number, min: 1, default: 1 },
    estimatedMonthlyConsumption: { type: Number, min: 0 }, // kWh/month
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

const DAYS_PER_MONTH = 30;

applianceSchema.pre("validate", function computeConsumption(next) {
  if (this.wattage != null && this.averageDailyHours != null) {
    const quantity = this.quantity || 1;
    const kWh = (this.wattage * quantity * this.averageDailyHours * DAYS_PER_MONTH) / 1000;
    this.estimatedMonthlyConsumption = Math.round(kWh * 100) / 100;
  }
  next();
});

applianceSchema.index({ createdBy: 1 });

module.exports = mongoose.model("Appliance", applianceSchema);

const mongoose = require("mongoose");

const solarAssessmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    city: { type: String, required: true, trim: true },
    monthlyUnits: { type: Number, required: true, min: 0 },
    roofArea: { type: Number, required: true, min: 0 }, // sq ft
    sunlightHours: { type: Number, required: true, min: 0, max: 14 },
    monthlyBill: { type: Number, required: true, min: 0 },
    recommendedSystemSize: { type: Number, min: 0 }, // kW
    estimatedPanels: { type: Number, min: 0 },
    estimatedCost: { type: Number, min: 0 }, // PKR
    estimatedMonthlySavings: { type: Number, min: 0 },
    estimatedAnnualSavings: { type: Number, min: 0 },
    estimatedROIYears: { type: Number, min: 0 },
    suitability: { type: String, enum: ["Excellent", "Good", "Moderate", "Low"] },
    recommendation: { type: String, default: "" },
  },
  { timestamps: true }
);

solarAssessmentSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("SolarAssessment", solarAssessmentSchema);

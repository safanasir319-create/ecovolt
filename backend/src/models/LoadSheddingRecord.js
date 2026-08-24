const mongoose = require("mongoose");

const affectedApplianceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    wattage: { type: Number, required: true, min: 1 },
    quantity: { type: Number, min: 1, default: 1 },
  },
  { _id: false }
);

const loadSheddingRecordSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: true },
    durationHours: { type: Number, required: true, min: 0, max: 24 },
    affectedAppliances: { type: [affectedApplianceSchema], default: [] },
    estimatedEnergyLoss: { type: Number, min: 0 }, // kWh
    financialLoss: { type: Number, min: 0 }, // PKR
    environmentalImpact: { type: Number, min: 0 }, // kg CO2
  },
  { timestamps: true }
);

loadSheddingRecordSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("LoadSheddingRecord", loadSheddingRecordSchema);

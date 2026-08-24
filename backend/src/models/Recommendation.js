const mongoose = require("mongoose");

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, trim: true, default: "General" },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    estimatedSavings: { type: Number, min: 0, default: 0 }, // PKR/month
    priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
    source: { type: String, enum: ["ai", "rule_based", "auditor"], default: "rule_based" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

recommendationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Recommendation", recommendationSchema);

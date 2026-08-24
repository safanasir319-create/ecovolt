const mongoose = require("mongoose");
const { ELECTRICITY_PROVIDERS } = require("../config/constants");

const billSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: String, enum: ELECTRICITY_PROVIDERS, required: [true, "Provider is required"] },
    billNumber: { type: String, trim: true, default: "" },
    billingMonth: {
      type: String,
      required: [true, "Billing month is required"],
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, "billingMonth must be in YYYY-MM format"],
    },
    issueDate: { type: Date },
    dueDate: { type: Date },
    previousReading: { type: Number, min: 0 },
    currentReading: { type: Number, min: 0 },
    unitsConsumed: { type: Number, required: [true, "Units consumed is required"], min: 0 },
    amount: { type: Number, required: [true, "Amount is required"], min: 0 },
    taxes: { type: Number, min: 0, default: 0 },
    peakUnits: { type: Number, min: 0, default: 0 },
    offPeakUnits: { type: Number, min: 0, default: 0 },
    isPaid: { type: Boolean, default: false },
    extractedByOCR: { type: Boolean, default: false },
    originalFileName: { type: String, default: "" },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "needs_correction"],
      default: "pending",
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Derived, display-only status: paid | overdue | unpaid. Not stored directly
// so it always reflects "now" relative to the due date.
billSchema.virtual("status").get(function status() {
  if (this.isPaid) return "paid";
  if (this.dueDate && this.dueDate.getTime() < Date.now()) return "overdue";
  return "unpaid";
});

billSchema.index({ user: 1, billingMonth: -1 });
billSchema.index({ user: 1, billNumber: 1 });

module.exports = mongoose.model("Bill", billSchema);

const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    shareToken: { type: String, index: true },

    name: { type: String, required: true },
    workName: { type: String, default: "" },
    phone: { type: String, required: true },

    // Optional Client Info
    email: { type: String, default: "" },
    occupation: { type: String, default: "" },
    address: { type: String, default: "" },

    total: { type: Number, required: true },
    paid: { type: Number, default: 0 },
    balance: { type: Number, required: true },

    // Reusable Charges Breakup
    chargeTemplateId: { type: String, default: "" },
    charges: [
      {
        id: { type: String },
        label: { type: String },
        // Mixed allows "" (blank) when a template is applied, or a number once filled
        amount: { type: mongoose.Schema.Types.Mixed, default: "" },
      },
    ],

    // Work Status
    statusTemplateId: { type: String, default: "tpl-default" },
    statusSteps: [
      {
        id: { type: String },
        title: { type: String },
        completed: { type: Boolean, default: false },
        completedAt: { type: String, default: null },
      },
    ],

    // Payment History
    history: [
      {
        id: { type: String },
        amount: { type: Number, required: true },
        date: { type: String },
        paymentDate: { type: String, default: "" },
        mode: {
          type: String,
          enum: ["UPI", "Cash", "NEFT", "RTGS", "Cheque", ""],
          default: "",
        },
        referenceNumber: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Client", clientSchema);

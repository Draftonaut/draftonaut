const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },

    name: { type: String, required: true },
    workName: { type: String },
    phone: { type: String, required: true },
    total: { type: Number, required: true },
    paid: { type: Number, default: 0 },
    balance: { type: Number, required: true },

    statusTemplateId: { type: String, default: "tpl-default" },
    statusSteps: [
      {
        id: { type: String },
        title: { type: String },
        completed: { type: Boolean, default: false },
        completedAt: { type: String, default: null },
      },
    ],

    history: [
      {
        id: { type: String },
        amount: { type: Number },
        date: { type: String },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Client", clientSchema);

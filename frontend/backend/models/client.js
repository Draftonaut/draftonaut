const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
  {
    // ADDED: This field links the client to the specific user account
    userId: { type: String, required: true },

    name: { type: String, required: true },
    workName: { type: String },
    phone: { type: String, required: true },
    total: { type: Number, required: true },
    paid: { type: Number, default: 0 },
    balance: { type: Number, required: true },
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

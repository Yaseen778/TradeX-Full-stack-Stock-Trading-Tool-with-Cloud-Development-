const { Schema } = require("mongoose");

const OrdersSchema = new Schema({
  name: String,
  qty: Number,
  price: Number,
  mode: String,
  timestamp: { type: Date, default: Date.now },
  // Auto-trade tracking fields
  isAutoTrade: { type: Boolean, default: false },
  reason: String
});

module.exports = { OrdersSchema };

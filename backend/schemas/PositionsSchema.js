const { Schema } = require("mongoose");

const PositionsSchema = new Schema({
  product: String,
  name: String,
  qty: Number,
  avg: Number,
  price: Number,
  net: String,
  day: String,
  isLoss: Boolean,
  // Auto-trading fields
  autoBuyEnabled: { type: Boolean, default: false },
  autoSellEnabled: { type: Boolean, default: false },
  buyTargetPrice: { type: Number, default: 0 },
  sellTargetPrice: { type: Number, default: 0 },
  autoBuyQuantity: { type: Number, default: 0 },
  lastAutoBuyTrigger: Date,
  lastAutoSellTrigger: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = { PositionsSchema };

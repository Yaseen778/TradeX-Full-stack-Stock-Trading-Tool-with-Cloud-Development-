const { Schema } = require("mongoose");

const WatchlistSchema = new Schema({
  symbol: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  change: {
    type: Number,
    default: 0
  },
  changePercent: {
    type: Number,
    default: 0
  },
  sector: {
    type: String,
    default: 'General',
    trim: true
  },
  marketCap: {
    type: String,
    default: 'N/A'
  },
  volume: {
    type: String,
    default: 'N/A'
  },
  high52Week: {
    type: Number,
    default: 0
  },
  low52Week: {
    type: Number,
    default: 0
  },
  pe: {
    type: String,
    default: 'N/A'
  },
  dividend: {
    type: String,
    default: 'N/A'
  },
  exchange: {
    type: String,
    default: 'NSE'
  },
  currency: {
    type: String,
    default: 'INR'
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Future: User association when multi-user support is added
  userId: {
    type: String,
    default: 'default-user'
  }
}, {
  timestamps: true
});

// Index for efficient queries
WatchlistSchema.index({ symbol: 1, userId: 1 }, { unique: true });
WatchlistSchema.index({ addedAt: -1 });
WatchlistSchema.index({ isActive: 1 });

module.exports = { WatchlistSchema };


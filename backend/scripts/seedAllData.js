const mongoose = require('mongoose');
const { HoldingsModel } = require('../model/HoldingsModel');
const { OrdersModel } = require('../model/OrdersModel');
const { WatchlistModel } = require('../model/WatchlistModel');
const { PositionsModel } = require('../model/PositionsModel');

// Sample holdings data
const sampleHoldings = [
  {
    name: "RELIANCE",
    qty: 5,
    avg: 2400.50,
    price: 2450.75,
    net: "+2.1%",
    day: "+2.5%"
  },
  {
    name: "TCS",
    qty: 3,
    avg: 3400.00,
    price: 3450.25,
    net: "+1.5%",
    day: "+1.8%"
  },
  {
    name: "HDFCBANK",
    qty: 8,
    avg: 1500.00,
    price: 1522.35,
    net: "+1.5%",
    day: "+0.5%"
  },
  {
    name: "INFY",
    qty: 4,
    avg: 1570.00,
    price: 1555.45,
    net: "-0.9%",
    day: "-1.2%"
  },
  {
    name: "BHARTIARTL",
    qty: 10,
    avg: 525.00,
    price: 541.15,
    net: "+3.1%",
    day: "+3.1%"
  },
  {
    name: "ITC",
    qty: 15,
    avg: 205.00,
    price: 207.90,
    net: "+1.4%",
    day: "+1.5%"
  },
  {
    name: "SBIN",
    qty: 20,
    avg: 415.00,
    price: 430.20,
    net: "+3.7%",
    day: "+4.2%"
  },
  {
    name: "WIPRO",
    qty: 6,
    avg: 565.00,
    price: 577.75,
    net: "+2.3%",
    day: "+2.8%"
  }
];

// Sample orders data
const sampleOrders = [
  {
    name: "RELIANCE",
    qty: 5,
    price: 2400.50,
    mode: "BUY",
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
  },
  {
    name: "TCS",
    qty: 3,
    price: 3400.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
  },
  {
    name: "HDFCBANK",
    qty: 8,
    price: 1500.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  },
  {
    name: "INFY",
    qty: 4,
    price: 1570.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  },
  {
    name: "BHARTIARTL",
    qty: 10,
    price: 525.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
  },
  {
    name: "ITC",
    qty: 15,
    price: 205.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
  },
  {
    name: "SBIN",
    qty: 20,
    price: 415.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000)
  },
  {
    name: "WIPRO",
    qty: 6,
    price: 565.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000)
  }
];

// Sample watchlist data
const sampleWatchlist = [
  {
    symbol: "BAJFINANCE",
    name: "Bajaj Finance Limited",
    price: 6850.30,
    change: 150.50,
    changePercent: 2.3,
    sector: "NBFC",
    marketCap: "₹4.2L Cr",
    volume: "15,67,890",
    high52Week: 7200.00,
    low52Week: 5800.00,
    pe: "25.5",
    dividend: "₹45.00",
    exchange: "NSE",
    currency: "INR",
    userId: "default-user"
  },
  {
    symbol: "TITAN",
    name: "Titan Company Limited",
    price: 3250.80,
    change: 19.20,
    changePercent: 0.6,
    sector: "Consumer Goods",
    marketCap: "₹2.9L Cr",
    volume: "12,45,678",
    high52Week: 3500.00,
    low52Week: 2800.00,
    pe: "45.2",
    dividend: "₹12.00",
    exchange: "NSE",
    currency: "INR",
    userId: "default-user"
  },
  {
    symbol: "ULTRACEMCO",
    name: "UltraTech Cement Limited",
    price: 7850.25,
    change: 245.75,
    changePercent: 3.2,
    sector: "Cement",
    marketCap: "₹2.1L Cr",
    volume: "8,90,123",
    high52Week: 8200.00,
    low52Week: 6800.00,
    pe: "18.5",
    dividend: "₹85.00",
    exchange: "NSE",
    currency: "INR",
    userId: "default-user"
  }
];

// Sample positions data
const samplePositions = [
  {
    product: "CNC",
    name: "EVEREADY",
    qty: 2,
    avg: 316.27,
    price: 312.35,
    net: "-1.24%",
    day: "-1.24%",
    isLoss: true
  },
  {
    product: "CNC",
    name: "JUBLFOOD",
    qty: 1,
    avg: 3124.75,
    price: 3082.65,
    net: "-1.35%",
    day: "-1.35%",
    isLoss: true
  },
  {
    product: "MIS",
    name: "BAJFINANCE",
    qty: 3,
    avg: 6800.00,
    price: 6850.30,
    net: "+0.74%",
    day: "+0.74%",
    isLoss: false
  },
  {
    product: "MIS",
    name: "TITAN",
    qty: 2,
    avg: 3200.00,
    price: 3250.80,
    net: "+1.59%",
    day: "+1.59%",
    isLoss: false
  }
];

async function seedAllData() {
  try {
    console.log('🌱 Seeding all sample data...\n');

    // Connect to MongoDB
    const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await HoldingsModel.deleteMany({});
    await OrdersModel.deleteMany({});
    await WatchlistModel.deleteMany({});
    await PositionsModel.deleteMany({});
    console.log('✅ Existing data cleared');

    // Insert sample data
    console.log('📈 Adding sample holdings...');
    await HoldingsModel.insertMany(sampleHoldings);
    console.log(`✅ Added ${sampleHoldings.length} holdings`);

    console.log('📋 Adding sample orders...');
    await OrdersModel.insertMany(sampleOrders);
    console.log(`✅ Added ${sampleOrders.length} orders`);

    console.log('⭐ Adding sample watchlist...');
    await WatchlistModel.insertMany(sampleWatchlist);
    console.log(`✅ Added ${sampleWatchlist.length} watchlist items`);

    console.log('📊 Adding sample positions...');
    await PositionsModel.insertMany(samplePositions);
    console.log(`✅ Added ${samplePositions.length} positions`);

    console.log('\n🎉 All sample data seeded successfully!');
    console.log('\n📊 Complete Summary:');
    console.log(`   Holdings: ${sampleHoldings.length} stocks`);
    console.log(`   Orders: ${sampleOrders.length} transactions`);
    console.log(`   Watchlist: ${sampleWatchlist.length} stocks`);
    console.log(`   Positions: ${samplePositions.length} intraday positions`);
    
    // Calculate portfolio metrics
    const holdingsValue = sampleHoldings.reduce((sum, holding) => sum + (holding.price * holding.qty), 0);
    const holdingsInvested = sampleHoldings.reduce((sum, holding) => sum + (holding.avg * holding.qty), 0);
    const holdingsPnL = holdingsValue - holdingsInvested;
    const holdingsPnLPercent = (holdingsPnL / holdingsInvested) * 100;
    
    const positionsValue = samplePositions.reduce((sum, position) => sum + (position.price * position.qty), 0);
    const positionsInvested = samplePositions.reduce((sum, position) => sum + (position.avg * position.qty), 0);
    const positionsPnL = positionsValue - positionsInvested;
    const positionsPnLPercent = (positionsPnL / positionsInvested) * 100;
    
    console.log('\n💰 Portfolio Metrics:');
    console.log(`   Holdings Value: ₹${holdingsValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Holdings P&L: ₹${holdingsPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${holdingsPnLPercent.toFixed(2)}%)`);
    console.log(`   Positions Value: ₹${positionsValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Positions P&L: ₹${positionsPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${positionsPnLPercent.toFixed(2)}%)`);
    
    const totalValue = holdingsValue + positionsValue;
    const totalInvested = holdingsInvested + positionsInvested;
    const totalPnL = totalValue - totalInvested;
    const totalPnLPercent = (totalPnL / totalInvested) * 100;
    
    console.log(`   Total Portfolio Value: ₹${totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Total P&L: ₹${totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${totalPnLPercent.toFixed(2)}%)`);

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

// Run the seeding function
seedAllData();

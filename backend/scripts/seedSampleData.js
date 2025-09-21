const mongoose = require('mongoose');
const { HoldingsModel } = require('../model/HoldingsModel');
const { OrdersModel } = require('../model/OrdersModel');
const { WatchlistModel } = require('../model/WatchlistModel');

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
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
  },
  {
    name: "TCS",
    qty: 3,
    price: 3400.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4 days ago
  },
  {
    name: "HDFCBANK",
    qty: 8,
    price: 1500.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
  },
  {
    name: "INFY",
    qty: 4,
    price: 1570.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
  },
  {
    name: "BHARTIARTL",
    qty: 10,
    price: 525.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    name: "ITC",
    qty: 15,
    price: 205.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
  },
  {
    name: "SBIN",
    qty: 20,
    price: 415.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
  },
  {
    name: "WIPRO",
    qty: 6,
    price: 565.00,
    mode: "BUY",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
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

async function seedSampleData() {
  try {
    console.log('🌱 Seeding sample data...\n');

    // Connect to MongoDB
    const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await HoldingsModel.deleteMany({});
    await OrdersModel.deleteMany({});
    await WatchlistModel.deleteMany({});
    console.log('✅ Existing data cleared');

    // Insert sample holdings
    console.log('📈 Adding sample holdings...');
    await HoldingsModel.insertMany(sampleHoldings);
    console.log(`✅ Added ${sampleHoldings.length} holdings`);

    // Insert sample orders
    console.log('📋 Adding sample orders...');
    await OrdersModel.insertMany(sampleOrders);
    console.log(`✅ Added ${sampleOrders.length} orders`);

    // Insert sample watchlist
    console.log('⭐ Adding sample watchlist...');
    await WatchlistModel.insertMany(sampleWatchlist);
    console.log(`✅ Added ${sampleWatchlist.length} watchlist items`);

    console.log('\n🎉 Sample data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Holdings: ${sampleHoldings.length} stocks`);
    console.log(`   Orders: ${sampleOrders.length} transactions`);
    console.log(`   Watchlist: ${sampleWatchlist.length} stocks`);
    
    console.log('\n💰 Portfolio Value:');
    const totalValue = sampleHoldings.reduce((sum, holding) => sum + (holding.price * holding.qty), 0);
    const totalInvested = sampleHoldings.reduce((sum, holding) => sum + (holding.avg * holding.qty), 0);
    const totalPnL = totalValue - totalInvested;
    const totalPnLPercent = (totalPnL / totalInvested) * 100;
    
    console.log(`   Total Invested: ₹${totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Current Value: ₹${totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Total P&L: ₹${totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${totalPnLPercent.toFixed(2)}%)`);

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

// Run the seeding function
seedSampleData();

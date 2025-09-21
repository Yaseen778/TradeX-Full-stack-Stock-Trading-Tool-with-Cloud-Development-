const mongoose = require('mongoose');
const { PositionsModel } = require('../model/PositionsModel');

// Sample positions data (intraday trading positions)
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
  },
  {
    product: "CNC",
    name: "ULTRACEMCO",
    qty: 1,
    avg: 7800.00,
    price: 7850.25,
    net: "+0.64%",
    day: "+0.64%",
    isLoss: false
  },
  {
    product: "MIS",
    name: "DRREDDY",
    qty: 4,
    avg: 5200.00,
    price: 5250.75,
    net: "+0.98%",
    day: "+0.98%",
    isLoss: false
  },
  {
    product: "CNC",
    name: "ICICIBANK",
    qty: 5,
    avg: 980.00,
    price: 985.60,
    net: "+0.57%",
    day: "+0.57%",
    isLoss: false
  },
  {
    product: "MIS",
    name: "HCLTECH",
    qty: 3,
    avg: 1240.00,
    price: 1250.25,
    net: "+0.83%",
    day: "+0.83%",
    isLoss: false
  }
];

async function seedPositions() {
  try {
    console.log('🌱 Seeding positions data...\n');

    // Connect to MongoDB
    const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // Clear existing positions
    console.log('🧹 Clearing existing positions...');
    await PositionsModel.deleteMany({});
    console.log('✅ Existing positions cleared');

    // Insert sample positions
    console.log('📈 Adding sample positions...');
    await PositionsModel.insertMany(samplePositions);
    console.log(`✅ Added ${samplePositions.length} positions`);

    console.log('\n🎉 Positions data seeded successfully!');
    console.log('\n📊 Positions Summary:');
    
    const totalPnL = samplePositions.reduce((sum, position) => {
      const pnl = (position.price - position.avg) * position.qty;
      return sum + pnl;
    }, 0);
    
    const totalInvested = samplePositions.reduce((sum, position) => {
      return sum + (position.avg * position.qty);
    }, 0);
    
    const totalPnLPercent = (totalPnL / totalInvested) * 100;
    
    console.log(`   Total Positions: ${samplePositions.length}`);
    console.log(`   Total Invested: ₹${totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    console.log(`   Total P&L: ₹${totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${totalPnLPercent.toFixed(2)}%)`);
    
    const profitPositions = samplePositions.filter(p => !p.isLoss).length;
    const lossPositions = samplePositions.filter(p => p.isLoss).length;
    
    console.log(`   Profit Positions: ${profitPositions}`);
    console.log(`   Loss Positions: ${lossPositions}`);

  } catch (error) {
    console.error('❌ Error seeding positions:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

// Run the seeding function
seedPositions();

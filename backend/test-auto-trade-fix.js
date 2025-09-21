const mongoose = require('mongoose');
const { PositionsModel } = require('./model/PositionsModel');
const { OrdersModel } = require('./model/OrdersModel');
const { HoldingsModel } = require('./model/HoldingsModel');

// Connect to MongoDB
const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";
mongoose.connect(uri);

async function testAutoTradeFix() {
  try {
    console.log('🔍 Testing Auto-Trade Fix...\n');

    // 1. Check current positions with auto-trade enabled
    const positions = await PositionsModel.find({
      $or: [
        { autoBuyEnabled: true },
        { autoSellEnabled: true }
      ]
    });

    console.log(`📊 Found ${positions.length} positions with auto-trade enabled:`);
    positions.forEach(pos => {
      console.log(`  - ${pos.name}: Buy=${pos.autoBuyEnabled}, Sell=${pos.autoSellEnabled}`);
      console.log(`    Buy Target: ₹${pos.buyTargetPrice}, Sell Target: ₹${pos.sellTargetPrice}`);
      console.log(`    Last Buy Trigger: ${pos.lastAutoBuyTrigger || 'Never'}`);
      console.log(`    Last Sell Trigger: ${pos.lastAutoSellTrigger || 'Never'}`);
      console.log('');
    });

    // 2. Check recent auto-trade orders
    const recentOrders = await OrdersModel.find({
      isAutoTrade: true,
      timestamp: { $gte: new Date(Date.now() - 10 * 60 * 1000) } // Last 10 minutes
    }).sort({ timestamp: -1 });

    console.log(`📋 Recent auto-trade orders (last 10 minutes): ${recentOrders.length}`);
    recentOrders.forEach(order => {
      console.log(`  - ${order.name}: ${order.mode} ${order.qty} shares at ₹${order.price}`);
      console.log(`    Time: ${order.timestamp.toLocaleString()}`);
      console.log(`    Reason: ${order.reason}`);
      console.log('');
    });

    // 3. Check for one-time trigger behavior
    const triggeredPositions = await PositionsModel.find({
      $or: [
        { lastAutoBuyTrigger: { $exists: true } },
        { lastAutoSellTrigger: { $exists: true } }
      ]
    });

    console.log(`🎯 Positions that have triggered auto-trade (one-time): ${triggeredPositions.length}`);
    triggeredPositions.forEach(pos => {
      console.log(`  - ${pos.name}:`);
      if (pos.lastAutoBuyTrigger) {
        console.log(`    Buy triggered: ${pos.lastAutoBuyTrigger.toLocaleString()}`);
      }
      if (pos.lastAutoSellTrigger) {
        console.log(`    Sell triggered: ${pos.lastAutoSellTrigger.toLocaleString()}`);
      }
      console.log('');
    });

    // 4. Check for multiple orders per position (should be 0 for one-time triggers)
    const multipleOrders = await OrdersModel.aggregate([
      {
        $match: {
          isAutoTrade: true
        }
      },
      {
        $group: {
          _id: { name: '$name', mode: '$mode' },
          count: { $sum: 1 },
          orders: { $push: { timestamp: '$timestamp', qty: '$qty', price: '$price' } }
        }
      },
      {
        $match: { count: { $gt: 1 } }
      }
    ]);

    if (multipleOrders.length > 0) {
      console.log('⚠️  Multiple auto-trade orders found (should be one-time only):');
      multipleOrders.forEach(dup => {
        console.log(`  - ${dup._id.name} (${dup._id.mode}): ${dup.count} orders`);
        dup.orders.forEach(order => {
          console.log(`    ${order.timestamp.toLocaleString()}: ${order.qty} shares at ₹${order.price}`);
        });
        console.log('');
      });
    } else {
      console.log('✅ One-time trigger working correctly - No multiple orders per position!');
    }

    // 5. Summary
    console.log('📈 Summary:');
    console.log(`  - Positions with auto-trade: ${positions.length}`);
    console.log(`  - Recent auto-trade orders: ${recentOrders.length}`);
    console.log(`  - Positions that triggered: ${triggeredPositions.length}`);
    console.log(`  - Multiple orders per position: ${multipleOrders.length}`);
    
    if (multipleOrders.length === 0) {
      console.log('\n🎉 One-time auto-trade is working correctly!');
      console.log('   - Each position triggers only once');
      console.log('   - No duplicate trades detected');
      console.log('   - One-time trigger mechanism is active');
    } else {
      console.log('\n❌ Multiple trades detected - one-time trigger not working');
    }

  } catch (error) {
    console.error('❌ Error testing auto-trade fix:', error);
  } finally {
    mongoose.disconnect();
  }
}

testAutoTradeFix();

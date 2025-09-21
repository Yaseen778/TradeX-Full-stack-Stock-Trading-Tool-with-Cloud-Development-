const { PositionsModel } = require("../model/PositionsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { HoldingsModel } = require("../model/HoldingsModel");

class AutoTradeService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.checkInterval = 30000; // Check every 30 seconds
  }

  start() {
    if (this.isRunning) {
      console.log('Auto-trade service is already running');
      return;
    }

    this.isRunning = true;
    console.log('Auto-trade service started');
    
    this.checkPositions();
    
    this.intervalId = setInterval(() => {
      this.checkPositions();
    }, this.checkInterval);
  }

  stop() {
    if (!this.isRunning) {
      console.log('Auto-trade service is not running');
      return;
    }

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    console.log('Auto-trade service stopped');
  }

  async checkPositions() {
    try {
      const positions = await PositionsModel.find({
        $or: [
          { autoBuyEnabled: true },
          { autoSellEnabled: true }
        ]
      });

      console.log(`Checking ${positions.length} positions for auto-trade triggers`);

      for (const position of positions) {
        await this.checkPositionTriggers(position);
      }
    } catch (error) {
      console.error('Error checking positions:', error);
    }
  }

  async checkPositionTriggers(position) {
    try {
      const currentPrice = position.price || 0;
      const avgPrice = position.avg || 0;
      const qty = position.qty || 0;

      const pnlAmount = (currentPrice - avgPrice) * qty;
      
      const pnlPercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;

      console.log(`${position.name}: P&L ₹${pnlAmount.toFixed(2)} (${pnlPercentage.toFixed(2)}%) - Price: ${currentPrice}, Avg: ${avgPrice}, Qty: ${qty}`);
      console.log(`Auto-trade settings: Buy=${position.autoBuyEnabled}, Sell=${position.autoSellEnabled}, BuyTarget=₹${position.buyTargetPrice}, SellTarget=₹${position.sellTargetPrice}, BuyQty=${position.autoBuyQuantity}`);

      position.net = `${pnlPercentage >= 0 ? '+' : ''}${pnlPercentage.toFixed(2)}%`;
      position.day = `${pnlPercentage >= 0 ? '+' : ''}${pnlPercentage.toFixed(2)}%`;
      position.isLoss = currentPrice < avgPrice;
      position.updatedAt = new Date();
      await position.save();

      // Check auto-sell trigger (price level) - ONE TIME ONLY
      if (position.autoSellEnabled && position.sellTargetPrice > 0 && currentPrice <= position.sellTargetPrice) {
        const lastTrigger = position.lastAutoSellTrigger;
        
        if (!lastTrigger) {
          console.log(`Auto-sell triggered for ${position.name}: Price ₹${currentPrice} <= Target ₹${position.sellTargetPrice}`);
          // Update trigger timestamp BEFORE executing trade
          position.lastAutoSellTrigger = new Date();
          await position.save();
          await this.executeAutoTrade(position, 'SELL', 'Price target reached');
        } else {
          console.log(`Auto-sell already triggered for ${position.name} on ${lastTrigger.toLocaleString()} - Skipping (one-time trigger)`);
        }
      }

      // Check auto-buy trigger (price level) - ONE TIME ONLY
      if (position.autoBuyEnabled && position.buyTargetPrice > 0 && currentPrice >= position.buyTargetPrice) {
        const lastTrigger = position.lastAutoBuyTrigger;
        
        if (!lastTrigger) {
          console.log(`Auto-buy triggered for ${position.name}: Price ₹${currentPrice} >= Target ₹${position.buyTargetPrice}`);
          // Update trigger timestamp BEFORE executing trade
          position.lastAutoBuyTrigger = new Date();
          await position.save();
          await this.executeAutoTrade(position, 'BUY', 'Price target reached');
        } else {
          console.log(`Auto-buy already triggered for ${position.name} on ${lastTrigger.toLocaleString()} - Skipping (one-time trigger)`);
        }
      }
    } catch (error) {
      console.error(`Error checking position ${position.name}:`, error);
    }
  }

  async executeAutoTrade(position, mode, reason) {
    try {
      // Additional safety check: Verify the position still exists and has auto-trade enabled
      const currentPosition = await PositionsModel.findById(position._id);
      if (!currentPosition) {
        console.log(`Position ${position.name} no longer exists - skipping auto-trade`);
        return;
      }

      // Check if auto-trade is still enabled
      if (mode === 'BUY' && !currentPosition.autoBuyEnabled) {
        console.log(`Auto-buy disabled for ${position.name} - skipping trade`);
        return;
      }
      if (mode === 'SELL' && !currentPosition.autoSellEnabled) {
        console.log(`Auto-sell disabled for ${position.name} - skipping trade`);
        return;
      }

      const buyQuantity = mode === 'BUY' ? (position.autoBuyQuantity || position.qty) : position.qty;
      const buyPrice = position.price;
      
      console.log(`Executing auto-trade: ${mode} ${buyQuantity} shares of ${position.name} at ₹${buyPrice}`);
      
      // Check for recent auto-trade orders to prevent duplicates
      const recentOrder = await OrdersModel.findOne({
        name: position.name,
        isAutoTrade: true,
        mode: mode,
        timestamp: { $gte: new Date(Date.now() - 2 * 60 * 1000) } // Last 2 minutes
      });

      if (recentOrder) {
        console.log(`Recent auto-trade order found for ${position.name} - skipping duplicate trade`);
        return;
      }

      const tradeData = {
        name: position.name,
        qty: buyQuantity,
        price: buyPrice,
        mode: mode,
        timestamp: new Date(),
        isAutoTrade: true,
        reason: reason
      };

      const order = new OrdersModel(tradeData);
      await order.save();
      console.log(`Order created: ${JSON.stringify(tradeData)}`);

      if (mode === 'SELL') {
        await PositionsModel.findByIdAndDelete(position._id);
        console.log(`Auto-sell executed: ${position.name} position closed`);
      } else if (mode === 'BUY') {
        console.log(`Adding ${buyQuantity} shares of ${position.name} to holdings...`);
        
        let holding = await HoldingsModel.findOne({ name: position.name });
        
        if (!holding) {
          console.log(`Creating new holding for ${position.name}`);
          holding = new HoldingsModel({
            name: position.name,
            qty: buyQuantity,
            avg: buyPrice,
            price: buyPrice,
            net: "0%",
            day: "0%",
          });
          await holding.save();
          console.log(`New holding created: ${buyQuantity} shares at ₹${buyPrice}`);
        } else {
          console.log(`Updating existing holding for ${position.name}`);
          const totalCostBefore = holding.avg * holding.qty;
          const totalCostAfter = totalCostBefore + (buyPrice * buyQuantity);
          const newQuantity = holding.qty + buyQuantity;
          
          holding.avg = totalCostAfter / newQuantity;
          holding.qty = newQuantity;
          holding.price = buyPrice; // Update last traded price
          await holding.save();
          console.log(`Holding updated: ${newQuantity} shares, new avg: ₹${holding.avg.toFixed(2)}`);
        }
        
        console.log(`Auto-buy completed: ${position.name} - ${buyQuantity} shares added to holdings`);
      }

    } catch (error) {
      console.error(`Error executing auto-trade for ${position.name}:`, error);
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
    }
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      checkInterval: this.checkInterval,
      nextCheck: this.intervalId ? new Date(Date.now() + this.checkInterval) : null
    };
  }

  setCheckInterval(intervalMs) {
    this.checkInterval = intervalMs;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }
}

const autoTradeService = new AutoTradeService();
module.exports = { autoTradeService };

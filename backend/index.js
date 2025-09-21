const path = require('path');
require("dotenv").config({ path: path.join(__dirname, '.env') });

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("./utils/sendEmail");

const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");
const { WatchlistModel } = require("./model/WatchlistModel");
const UserModel = require("./model/UserModel");
const DatabaseUtils = require("./utils/databaseUtils");
const { autoTradeService } = require("./services/autoTradeService");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Debug environment variables
console.log("Environment variables loaded:");
console.log("PORT:", process.env.PORT);
console.log("MONGO_URL:", process.env.MONGO_URL);
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "***" : "undefined");
console.log("EMAIL_USER:", process.env.EMAIL_USER ? "***" : "undefined");
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "***" : "undefined");

const app = express();

app.use(cors());
app.use(bodyParser.json());

// ===================== AUTHENTICATION MIDDLEWARE =====================
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded.userId).select('-passwordHash');
    
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid token" });
  }
};

// ===================== AUTHENTICATION ROUTES =====================
app.post("/auth/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Check if user already exists
    const existingUser = await UserModel.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ message: "User with this email or username already exists" });
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create new user
    const user = new UserModel({
      username,
      email,
      passwordHash
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user by email
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/auth/me", authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ===================== PASSWORD RESET ROUTES =====================
app.post("/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user by email
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User with this email not found" });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token to user
    user.resetToken = resetToken;
    user.resetTokenExpiry = resetTokenExpiry;
    await user.save();

    // Send reset email
    const resetLink = `http://localhost:3001/reset-password/${resetToken}`;
    const resetEmailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #667eea; text-align: center;">Password Reset Request</h1>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="color: #333;">Reset Your Password</h2>
          <p style="color: #666; line-height: 1.6;">
            Hi ${user.username},<br><br>
            You requested a password reset for your TradeX account.<br><br>
            Click the button below to reset your password. This link will expire in 1 hour.<br><br>
            <a href="${resetLink}" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a><br><br>
            If you didn't request this reset, please ignore this email.<br><br>
            Best regards,<br>
            The TradeX Team
          </p>
        </div>
      </div>
    `;

    await sendEmail(email, "Password Reset Request - TradeX", resetEmailHtml);

    res.json({ 
      message: "Password reset email sent successfully",
      email: email, // Return email for confirmation
      // Development mode: also return the reset token for testing
      ...(process.env.NODE_ENV !== 'production' && { resetToken: resetToken })
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/auth/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token and new password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Find user with valid reset token
    const user = await UserModel.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    // Hash new password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Update user password and clear reset token
    user.passwordHash = passwordHash;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    // Send confirmation email
    try {
      const confirmationEmailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea; text-align: center;">Password Updated Successfully</h1>
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #333;">Your password has been updated</h2>
            <p style="color: #666; line-height: 1.6;">
              Hi ${user.username},<br><br>
              Your TradeX account password has been successfully updated.<br><br>
              If you didn't make this change, please contact our support team immediately.<br><br>
              Best regards,<br>
              The TradeX Team
            </p>
          </div>
        </div>
      `;
      
      await sendEmail(user.email, "Password Updated - TradeX", confirmationEmailHtml);
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
      // Don't fail password reset if email fails
    }

    res.json({ 
      message: "Password reset successfully",
      email: user.email
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ===================== VALIDATION HELPERS =====================
const validateTradeInput = (req, res, next) => {
  const { name, qty, price } = req.body;
  
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ 
      code: 'INVALID_NAME', 
      message: 'Stock name is required and must be a non-empty string' 
    });
  }
  
  if (!qty || typeof qty !== 'number' || qty <= 0) {
    return res.status(400).json({ 
      code: 'INVALID_QUANTITY', 
      message: 'Quantity must be a positive number' 
    });
  }
  
  if (!price || typeof price !== 'number' || price <= 0) {
    return res.status(400).json({ 
      code: 'INVALID_PRICE', 
      message: 'Price must be a positive number' 
    });
  }
  
  next();
};

// ===================== TRADE SERVICE =====================
const executeTrade = async (name, qty, price, mode) => {
  return await DatabaseUtils.executeWithTransaction(async (session) => {
    try {
      if (mode === 'BUY') {
        // Find existing holding or create new one
        let holding = await HoldingsModel.findOne({ name });
        
        if (!holding) {
          // Create new holding
          holding = new HoldingsModel({
            name,
            qty,
            avg: price,
            price,
            net: "0%",
            day: "0%",
          });
          if (session) {
            await holding.save({ session });
          } else {
            await holding.save();
          }
        } else {
          // Update existing holding with new average price
          const totalCostBefore = holding.avg * holding.qty;
          const totalCostAfter = totalCostBefore + (price * qty);
          const newQuantity = holding.qty + qty;
          
          holding.avg = totalCostAfter / newQuantity;
          holding.qty = newQuantity;
          holding.price = price; // Update last traded price
          
          if (session) {
            await holding.save({ session });
          } else {
            await holding.save();
          }
        }
      } else if (mode === 'SELL') {
        // Find holding to sell
        const holding = await HoldingsModel.findOne({ name });
        
        if (!holding) {
          throw new Error('Stock not found in holdings');
        }
        
        if (holding.qty < qty) {
          throw new Error('Insufficient quantity to sell');
        }
        
        // Update holding quantity
        holding.qty -= qty;
        
        if (holding.qty === 0) {
          // Remove holding if quantity becomes zero
          if (session) {
            await HoldingsModel.deleteOne({ _id: holding._id }).session(session);
          } else {
            await HoldingsModel.deleteOne({ _id: holding._id });
          }
        } else {
          if (session) {
            await holding.save({ session });
          } else {
            await holding.save();
          }
        }
      }
      
      // Create order record
      const order = new OrdersModel({
        name,
        qty,
        price,
        mode,
        timestamp: new Date()
      });
      
      if (session) {
        await order.save({ session });
      } else {
        await order.save();
      }
      
      return { success: true };
      
    } catch (error) {
      console.error('Trade execution error:', error);
      throw error;
    }
  });
};

// ✅ Fix for 404: Add root route
app.get("/", (req, res) => {
  res.redirect("/allHoldings");
});

// app.get("/addHoldings", async (req, res) => {
//   let tempHoldings = [
//     {
//       name: "BHARTIARTL",
//       qty: 2,
//       avg: 538.05,
//       price: 541.15,
//       net: "+0.58%",
//       day: "+2.99%",
//     },
//     {
//       name: "HDFCBANK",
//       qty: 2,
//       avg: 1383.4,
//       price: 1522.35,
//       net: "+10.04%",
//       day: "+0.11%",
//     },
//     {
//       name: "HINDUNILVR",
//       qty: 1,
//       avg: 2335.85,
//       price: 2417.4,
//       net: "+3.49%",
//       day: "+0.21%",
//     },
//     {
//       name: "INFY",
//       qty: 1,
//       avg: 1350.5,
//       price: 1555.45,
//       net: "+15.18%",
//       day: "-1.60%",
//       isLoss: true,
//     },
//     {
//       name: "ITC",
//       qty: 5,
//       avg: 202.0,
//       price: 207.9,
//       net: "+2.92%",
//       day: "+0.80%",
//     },
//     {
//       name: "KPITTECH",
//       qty: 5,
//       avg: 250.3,
//       price: 266.45,
//       net: "+6.45%",
//       day: "+3.54%",
//     },
//     {
//       name: "M&M",
//       qty: 2,
//       avg: 809.9,
//       price: 779.8,
//       net: "-3.72%",
//       day: "-0.01%",
//       isLoss: true,
//     },
//     {
//       name: "RELIANCE",
//       qty: 1,
//       avg: 2193.7,
//       price: 2112.4,
//       net: "-3.71%",
//       day: "+1.44%",
//     },
//     {
//       name: "SBIN",
//       qty: 4,
//       avg: 324.35,
//       price: 430.2,
//       net: "+32.63%",
//       day: "-0.34%",
//       isLoss: true,
//     },
//     {
//       name: "SGBMAY29",
//       qty: 2,
//       avg: 4727.0,
//       price: 4719.0,
//       net: "-0.17%",
//       day: "+0.15%",
//     },
//     {
//       name: "TATAPOWER",
//       qty: 5,
//       avg: 104.2,
//       price: 124.15,
//       net: "+19.15%",
//       day: "-0.24%",
//       isLoss: true,
//     },
//     {
//       name: "TCS",
//       qty: 1,
//       avg: 3041.7,
//       price: 3194.8,
//       net: "+5.03%",
//       day: "-0.25%",
//       isLoss: true,
//     },
//     {
//       name: "WIPRO",
//       qty: 4,
//       avg: 489.3,
//       price: 577.75,
//       net: "+18.08%",
//       day: "+0.32%",
//     },
//   ];

//   tempHoldings.forEach((item) => {
//     let newHolding = new HoldingsModel({
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.day,
//       day: item.day,
//     });

//     newHolding.save();
//   });
//   res.send("Done!");
// });

// app.get("/addPositions", async (req, res) => {
//   let tempPositions = [
//     {
//       product: "CNC",
//       name: "EVEREADY",
//       qty: 2,
//       avg: 316.27,
//       price: 312.35,
//       net: "+0.58%",
//       day: "-1.24%",
//       isLoss: true,
//     },
//     {
//       product: "CNC",
//       name: "JUBLFOOD",
//       qty: 1,
//       avg: 3124.75,
//       price: 3082.65,
//       net: "+10.04%",
//       day: "-1.35%",
//       isLoss: true,
//     },
//   ];

//   tempPositions.forEach((item) => {
//     let newPosition = new PositionsModel({
//       product: item.product,
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.net,
//       day: item.day,
//       isLoss: item.isLoss,
//     });

//     newPosition.save();
//   });
//   res.send("Done!");
// });

app.get("/allHoldings", async (req, res) => {
  try {
    const allHoldings = await HoldingsModel.find({});
    
    // Calculate dynamic percentages for each holding
    const holdingsWithCalculatedData = allHoldings.map(holding => {
      const currentPrice = holding.price || 0;
      const avgPrice = holding.avg || 0;
      const qty = holding.qty || 0;
      
      // Calculate P&L percentage
      const pnlPercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
      
      // Calculate day change percentage (same as P&L for now)
      const dayChangePercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
      
      return {
        ...holding.toObject(),
        net: `${pnlPercentage >= 0 ? '+' : ''}${pnlPercentage.toFixed(2)}%`,
        day: `${dayChangePercentage >= 0 ? '+' : ''}${dayChangePercentage.toFixed(2)}%`,
        isLoss: currentPrice < avgPrice,
        pnl: (currentPrice - avgPrice) * qty,
        currentValue: currentPrice * qty,
        invested: avgPrice * qty
      };
    });
    
    res.json(holdingsWithCalculatedData);
  } catch (error) {
    console.error('Error fetching holdings:', error);
    res.status(500).json({
      code: 'FETCH_HOLDINGS_FAILED',
      message: error.message || 'Failed to fetch holdings'
    });
  }
});

app.get("/allPositions", async (req, res) => {
  try {
    const allPositions = await PositionsModel.find({});
    
    // Calculate dynamic percentages for each position
    const positionsWithCalculatedData = allPositions.map(position => {
      const currentPrice = position.price || 0;
      const avgPrice = position.avg || 0;
      const qty = position.qty || 0;
      
      // Calculate P&L percentage
      const pnlPercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
      
      // Calculate day change percentage (same as P&L for now)
      const dayChangePercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
      
      return {
        ...position.toObject(),
        net: `${pnlPercentage >= 0 ? '+' : ''}${pnlPercentage.toFixed(2)}%`,
        day: `${dayChangePercentage >= 0 ? '+' : ''}${dayChangePercentage.toFixed(2)}%`,
        isLoss: currentPrice < avgPrice
      };
    });
    
    res.json(positionsWithCalculatedData);
  } catch (error) {
    console.error('Error fetching positions:', error);
    res.status(500).json({
      code: 'FETCH_POSITIONS_FAILED',
      message: error.message || 'Failed to fetch positions'
    });
  }
});

// ✅ Add to Positions API
app.post("/addToPositions", async (req, res) => {
  try {
    const { name, product = "CNC", qty, price, autoBuyEnabled = false, autoSellEnabled = false, buyTargetPrice = 0, sellTargetPrice = 0, autoBuyQuantity = 0 } = req.body;
    
    // Validate required fields
    if (!name || !qty || !price) {
      return res.status(400).json({
        code: 'MISSING_FIELDS',
        message: 'Name, quantity, and price are required'
      });
    }

    let position = await PositionsModel.findOne({ name });

    if (position) {
      // Update existing position
      position.qty += qty;
      position.avg = ((position.avg * (position.qty - qty)) + (price * qty)) / position.qty;
      position.price = price; // Update current price
      position.updatedAt = new Date();
      // Update auto-trade settings if provided
      position.autoBuyEnabled = autoBuyEnabled;
      position.autoSellEnabled = autoSellEnabled;
      position.buyTargetPrice = buyTargetPrice;
      position.sellTargetPrice = sellTargetPrice;
      position.autoBuyQuantity = autoBuyQuantity;
    } else {
      // Create new position
      position = new PositionsModel({
        product,
        name,
        qty,
        avg: price,
        price,
        net: "0%",
        day: "0%",
        isLoss: false,
        autoBuyEnabled,
        autoSellEnabled,
        buyTargetPrice,
        sellTargetPrice,
        autoBuyQuantity
      });
    }
    
    await position.save();
    
    res.json({
      message: "Position added/updated successfully",
      position
    });
  } catch (error) {
    console.error('Add to positions error:', error);
    res.status(500).json({
      code: 'ADD_POSITION_FAILED',
      message: error.message || "Failed to add position"
    });
  }
});

// ✅ Update Auto-Trade Settings
app.put("/positions/:id/autoTrade", async (req, res) => {
  try {
    const { id } = req.params;
    const { autoBuyEnabled, autoSellEnabled, buyTargetPrice, sellTargetPrice, autoBuyQuantity } = req.body;
    
    const position = await PositionsModel.findById(id);
    
    if (!position) {
      return res.status(404).json({
        code: 'POSITION_NOT_FOUND',
        message: 'Position not found'
      });
    }
    
    // Store old values to check if targets changed
    const oldBuyTarget = position.buyTargetPrice;
    const oldSellTarget = position.sellTargetPrice;
    
    // Update auto-trade settings
    position.autoBuyEnabled = autoBuyEnabled !== undefined ? autoBuyEnabled : position.autoBuyEnabled;
    position.autoSellEnabled = autoSellEnabled !== undefined ? autoSellEnabled : position.autoSellEnabled;
    position.buyTargetPrice = buyTargetPrice !== undefined ? buyTargetPrice : position.buyTargetPrice;
    position.sellTargetPrice = sellTargetPrice !== undefined ? sellTargetPrice : position.sellTargetPrice;
    position.autoBuyQuantity = autoBuyQuantity !== undefined ? autoBuyQuantity : position.autoBuyQuantity;
    position.updatedAt = new Date();
    
    // Reset trigger timestamps if targets changed (allows new triggers)
    if (buyTargetPrice !== undefined && buyTargetPrice !== oldBuyTarget) {
      position.lastAutoBuyTrigger = null;
      console.log(`Buy target changed for ${position.name}: ${oldBuyTarget} → ${buyTargetPrice} - Reset trigger`);
    }
    if (sellTargetPrice !== undefined && sellTargetPrice !== oldSellTarget) {
      position.lastAutoSellTrigger = null;
      console.log(`Sell target changed for ${position.name}: ${oldSellTarget} → ${sellTargetPrice} - Reset trigger`);
    }
    
    await position.save();
    
    res.json({
      message: "Auto-trade settings updated successfully",
      position
    });
  } catch (error) {
    console.error('Update auto-trade settings error:', error);
    res.status(500).json({
      code: 'UPDATE_AUTO_TRADE_FAILED',
      message: error.message || "Failed to update auto-trade settings"
    });
  }
});

// ✅ Close Position API
app.post("/positions/:id/close", async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    
    const position = await PositionsModel.findById(id);
    
    if (!position) {
      return res.status(404).json({
        code: 'POSITION_NOT_FOUND',
        message: 'Position not found'
      });
    }
    
    const closeQty = quantity || position.qty;
    
    if (closeQty >= position.qty) {
      // Close entire position
      await PositionsModel.findByIdAndDelete(id);
      res.json({
        message: "Position closed successfully",
        closedQuantity: position.qty
      });
    } else {
      // Partial close
      position.qty -= closeQty;
      await position.save();
      res.json({
        message: "Position partially closed successfully",
        closedQuantity: closeQty,
        remainingQuantity: position.qty
      });
    }
  } catch (error) {
    console.error('Close position error:', error);
    res.status(500).json({
      code: 'CLOSE_POSITION_FAILED',
      message: error.message || "Failed to close position"
    });
  }
});

// ✅ Update Position Price (for testing)
app.put("/positions/:id/price", async (req, res) => {
  try {
    const { id } = req.params;
    const { price } = req.body;

    const position = await PositionsModel.findById(id);

    if (!position) {
      return res.status(404).json({
        code: 'POSITION_NOT_FOUND',
        message: 'Position not found'
      });
    }

    position.price = price;
    position.updatedAt = new Date();

    // Calculate updated percentages
    const currentPrice = position.price || 0;
    const avgPrice = position.avg || 0;

    // Calculate P&L percentage
    const pnlPercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;

    // Calculate day change percentage
    const dayChangePercentage = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;

    // Update percentages
    position.net = `${pnlPercentage >= 0 ? '+' : ''}${pnlPercentage.toFixed(2)}%`;
    position.day = `${dayChangePercentage >= 0 ? '+' : ''}${dayChangePercentage.toFixed(2)}%`;
    position.isLoss = currentPrice < avgPrice;

    await position.save();

    res.json({
      message: "Position price updated successfully",
      position
    });
  } catch (error) {
    console.error('Update position price error:', error);
    res.status(500).json({
      code: 'UPDATE_PRICE_FAILED',
      message: error.message || "Failed to update position price"
    });
  }
});

// ✅ Enhanced Order Management
app.post("/newOrder", validateTradeInput, async (req, res) => {
  try {
    const { name, qty, price, mode = 'BUY' } = req.body;
    
    await executeTrade(name, qty, price, mode);
    
    const updatedHoldings = await HoldingsModel.find({});
    res.json({ 
      message: "Order executed successfully", 
      updatedHoldings,
      order: { name, qty, price, mode }
    });
  } catch (error) {
    console.error('Trade execution error:', error);
    res.status(500).json({ 
      code: 'TRADE_FAILED',
      message: error.message || "Failed to execute trade" 
    });
  }
});

// ✅ Sell Stock API
app.post("/sellStock", validateTradeInput, async (req, res) => {
  try {
    const { name, qty, price } = req.body;

    await executeTrade(name, qty, price, 'SELL');
    
    const updatedHoldings = await HoldingsModel.find({});
    res.json({ 
      message: "Stock sold successfully", 
      updatedHoldings,
      order: { name, qty, price, mode: 'SELL' }
    });
  } catch (error) {
    console.error('Sell trade error:', error);
    
    if (error.message === 'Stock not found in holdings') {
      return res.status(404).json({ 
        code: 'STOCK_NOT_FOUND',
        message: error.message 
      });
    }
    
    if (error.message === 'Insufficient quantity to sell') {
      return res.status(400).json({ 
        code: 'INSUFFICIENT_QUANTITY',
        message: error.message 
      });
    }
    
    res.status(500).json({ 
      code: 'SELL_FAILED',
      message: error.message || "Failed to sell stock" 
    });
  }
});

// ✅ Get all orders
app.get("/allOrders", async (req, res) => {
  try {
    const orders = await OrdersModel.find({}).sort({ timestamp: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// ===================== MARKETPLACE APIs =====================

// ✅ Reset Database - Clear all collections
app.delete("/resetDatabase", async (req, res) => {
  try {
    await DatabaseUtils.executeWithTransaction(async (session) => {
      // Clear all collections
      if (session) {
        await HoldingsModel.deleteMany({}).session(session);
        await OrdersModel.deleteMany({}).session(session);
        await PositionsModel.deleteMany({}).session(session);
        await WatchlistModel.deleteMany({}).session(session);
      } else {
        await HoldingsModel.deleteMany({});
        await OrdersModel.deleteMany({});
        await PositionsModel.deleteMany({});
        await WatchlistModel.deleteMany({});
      }
    });
    
    res.json({ 
      message: "Database reset successfully",
      clearedCollections: ["holdings", "orders", "positions", "watchlist"]
    });
  } catch (error) {
    console.error("Database reset error:", error);
    res.status(500).json({ 
      message: "Failed to reset database",
      error: error.message 
    });
  }
});

// ✅ Get Marketplace Stocks
app.get("/marketplace/stocks", async (req, res) => {
  try {
    const marketplaceStocks = [
      // Large Cap Stocks
      { symbol: "RELIANCE", name: "Reliance Industries Limited", price: 2450.75, sector: "Oil & Gas", change: "+2.5%", volume: "45,67,890", marketCap: "₹16.5L Cr" },
      { symbol: "TCS", name: "Tata Consultancy Services Limited", price: 3450.25, sector: "IT Services", change: "+1.8%", volume: "12,34,567", marketCap: "₹12.7L Cr" },
      { symbol: "HDFCBANK", name: "HDFC Bank Limited", price: 1522.35, sector: "Banking", change: "+0.5%", volume: "78,90,123", marketCap: "₹11.2L Cr" },
      { symbol: "INFY", name: "Infosys Limited", price: 1555.45, sector: "IT Services", change: "-1.2%", volume: "34,56,789", marketCap: "₹6.5L Cr" },
      { symbol: "BHARTIARTL", name: "Bharti Airtel Limited", price: 541.15, sector: "Telecommunications", change: "+3.1%", volume: "56,78,901", marketCap: "₹3.1L Cr" },
      { symbol: "HINDUNILVR", name: "Hindustan Unilever Limited", price: 2417.40, sector: "FMCG", change: "+0.8%", volume: "23,45,678", marketCap: "₹5.7L Cr" },
      { symbol: "ITC", name: "ITC Limited", price: 207.90, sector: "FMCG", change: "+1.5%", volume: "67,89,012", marketCap: "₹2.6L Cr" },
      { symbol: "SBIN", name: "State Bank of India", price: 430.20, sector: "Banking", change: "+4.2%", volume: "89,01,234", marketCap: "₹3.8L Cr" },
      { symbol: "WIPRO", name: "Wipro Limited", price: 577.75, sector: "IT Services", change: "+2.8%", volume: "45,67,890", marketCap: "₹3.2L Cr" },
      { symbol: "TATAPOWER", name: "Tata Power Company Limited", price: 124.15, sector: "Power", change: "+5.1%", volume: "78,90,123", marketCap: "₹39,500 Cr" },
      
      // Mid Cap Stocks
      { symbol: "M&M", name: "Mahindra & Mahindra Limited", price: 779.80, sector: "Automobile", change: "-0.8%", volume: "34,56,789", marketCap: "₹97,200 Cr" },
      { symbol: "KPITTECH", name: "KPIT Technologies Limited", price: 266.45, sector: "IT Services", change: "+3.5%", volume: "56,78,901", marketCap: "₹7,200 Cr" },
      { symbol: "NESTLEIND", name: "Nestle India Limited", price: 18950.25, sector: "FMCG", change: "+1.2%", volume: "12,34,567", marketCap: "₹1.8L Cr" },
      { symbol: "MARUTI", name: "Maruti Suzuki India Limited", price: 9850.75, sector: "Automobile", change: "+2.1%", volume: "23,45,678", marketCap: "₹3.1L Cr" },
      { symbol: "ASIANPAINT", name: "Asian Paints Limited", price: 3250.50, sector: "Paints", change: "+0.9%", volume: "45,67,890", marketCap: "₹3.1L Cr" },
      
      // Additional Popular Stocks
      { symbol: "BAJFINANCE", name: "Bajaj Finance Limited", price: 6850.30, sector: "NBFC", change: "+2.3%", volume: "15,67,890", marketCap: "₹4.2L Cr" },
      { symbol: "HDFCLIFE", name: "HDFC Life Insurance Company Limited", price: 625.45, sector: "Insurance", change: "+1.7%", volume: "28,90,123", marketCap: "₹1.3L Cr" },
      { symbol: "TITAN", name: "Titan Company Limited", price: 3250.80, sector: "Consumer Goods", change: "+0.6%", volume: "12,45,678", marketCap: "₹2.9L Cr" },
      { symbol: "ULTRACEMCO", name: "UltraTech Cement Limited", price: 7850.25, sector: "Cement", change: "+3.2%", volume: "8,90,123", marketCap: "₹2.1L Cr" },
      { symbol: "DRREDDY", name: "Dr. Reddy's Laboratories Limited", price: 5250.75, sector: "Pharmaceuticals", change: "+1.4%", volume: "18,45,678", marketCap: "₹87,500 Cr" },
      
      // Banking Stocks
      { symbol: "ICICIBANK", name: "ICICI Bank Limited", price: 985.60, sector: "Banking", change: "+2.1%", volume: "45,67,890", marketCap: "₹6.8L Cr" },
      { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank Limited", price: 1850.40, sector: "Banking", change: "+0.9%", volume: "23,45,678", marketCap: "₹3.7L Cr" },
      { symbol: "AXISBANK", name: "Axis Bank Limited", price: 1125.80, sector: "Banking", change: "+1.8%", volume: "34,56,789", marketCap: "₹3.3L Cr" },
      
      // IT Stocks
      { symbol: "HCLTECH", name: "HCL Technologies Limited", price: 1250.25, sector: "IT Services", change: "+2.5%", volume: "28,90,123", marketCap: "₹3.4L Cr" },
      { symbol: "TECHM", name: "Tech Mahindra Limited", price: 1250.75, sector: "IT Services", change: "+1.2%", volume: "15,67,890", marketCap: "₹1.2L Cr" },
      
      // FMCG Stocks
      { symbol: "BRITANNIA", name: "Britannia Industries Limited", price: 4850.30, sector: "FMCG", change: "+0.7%", volume: "8,45,678", marketCap: "₹1.2L Cr" },
      { symbol: "DABUR", name: "Dabur India Limited", price: 525.45, sector: "FMCG", change: "+1.1%", volume: "12,90,123", marketCap: "₹92,500 Cr" },
      
      // Energy Stocks
      { symbol: "ONGC", name: "Oil and Natural Gas Corporation Limited", price: 185.60, sector: "Oil & Gas", change: "+2.8%", volume: "45,67,890", marketCap: "₹2.3L Cr" },
      { symbol: "IOC", name: "Indian Oil Corporation Limited", price: 95.25, sector: "Oil & Gas", change: "+1.5%", volume: "78,90,123", marketCap: "₹1.3L Cr" },
      
      // Telecom Stocks
      { symbol: "JIO", name: "Reliance Jio Infocomm Limited", price: 125.80, sector: "Telecommunications", change: "+3.5%", volume: "34,56,789", marketCap: "₹8.5L Cr" },
      
      // Automobile Stocks
      { symbol: "TATAMOTORS", name: "Tata Motors Limited", price: 485.30, sector: "Automobile", change: "+2.2%", volume: "56,78,901", marketCap: "₹1.6L Cr" },
      { symbol: "BAJAJ-AUTO", name: "Bajaj Auto Limited", price: 4250.75, sector: "Automobile", change: "+1.8%", volume: "12,45,678", marketCap: "₹1.2L Cr" },
      
      // Pharmaceutical Stocks
      { symbol: "SUNPHARMA", name: "Sun Pharmaceutical Industries Limited", price: 1125.40, sector: "Pharmaceuticals", change: "+0.8%", volume: "28,90,123", marketCap: "₹2.7L Cr" },
      { symbol: "CIPLA", name: "Cipla Limited", price: 1250.25, sector: "Pharmaceuticals", change: "+1.3%", volume: "15,67,890", marketCap: "₹1.0L Cr" }
    ];
    
    res.json(marketplaceStocks);
  } catch (error) {
    console.error("Marketplace stocks error:", error);
    res.status(500).json({ 
      message: "Failed to fetch marketplace stocks",
      error: error.message 
    });
  }
});

// ✅ Buy Stock API
app.post("/buyStock", validateTradeInput, async (req, res) => {
  try {
    const { symbol, name, price, qty } = req.body;
    
    // Use the existing executeTrade function with BUY mode
    await executeTrade(name || symbol, qty, price, 'BUY');
    
    // Get updated data
    const updatedHoldings = await HoldingsModel.find({});
    const recentOrders = await OrdersModel.find({}).sort({ timestamp: -1 }).limit(5);
    
    res.json({ 
      message: "Stock purchased successfully", 
      updatedHoldings,
      recentOrders,
      order: { name: name || symbol, qty, price, mode: 'BUY' }
    });
  } catch (error) {
    console.error('Buy stock error:', error);
    res.status(500).json({ 
      code: 'BUY_FAILED',
      message: error.message || "Failed to buy stock" 
    });
  }
});

// ===================== WATCHLIST APIs =====================

// ✅ Get all watchlist items
app.get("/watchlist", async (req, res) => {
  try {
    const watchlist = await WatchlistModel.find({ isActive: true })
      .sort({ addedAt: -1 });
    res.json(watchlist);
  } catch (error) {
    console.error("Get watchlist error:", error);
    res.status(500).json({ 
      message: "Failed to fetch watchlist",
      error: error.message 
    });
  }
});

// ✅ Add stock to watchlist
app.post("/watchlist", async (req, res) => {
  try {
    const { 
      symbol, 
      name, 
      price, 
      change = 0, 
      changePercent = 0, 
      sector = 'General',
      marketCap = 'N/A',
      volume = 'N/A',
      high52Week = 0,
      low52Week = 0,
      pe = 'N/A',
      dividend = 'N/A',
      exchange = 'NSE',
      currency = 'INR'
    } = req.body;

    // Validation
    if (!symbol || !name || !price) {
      return res.status(400).json({ 
        message: "Symbol, name, and price are required" 
      });
    }

    // Check if stock already exists in watchlist
    const existingStock = await WatchlistModel.findOne({ 
      symbol: symbol.toUpperCase(),
      userId: 'default-user' // For now, single user
    });

    if (existingStock) {
      return res.status(400).json({ 
        message: "Stock already exists in watchlist" 
      });
    }

    // Create new watchlist item
    const watchlistItem = new WatchlistModel({
      symbol: symbol.toUpperCase(),
      name,
      price,
      change,
      changePercent,
      sector,
      marketCap,
      volume,
      high52Week,
      low52Week,
      pe,
      dividend,
      exchange,
      currency,
      userId: 'default-user'
    });

    await watchlistItem.save();

    res.status(201).json({
      message: "Stock added to watchlist successfully",
      watchlistItem
    });

  } catch (error) {
    console.error("Add to watchlist error:", error);
    res.status(500).json({ 
      message: "Failed to add stock to watchlist",
      error: error.message 
    });
  }
});

// ✅ Remove stock from watchlist
app.delete("/watchlist/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ 
        message: "Symbol is required" 
      });
    }

    const result = await WatchlistModel.findOneAndUpdate(
      { 
        symbol: symbol.toUpperCase(),
        userId: 'default-user'
      },
      { isActive: false },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ 
        message: "Stock not found in watchlist" 
      });
    }

    res.json({
      message: "Stock removed from watchlist successfully",
      removedStock: result
    });

  } catch (error) {
    console.error("Remove from watchlist error:", error);
    res.status(500).json({ 
      message: "Failed to remove stock from watchlist",
      error: error.message 
    });
  }
});

// ✅ Update watchlist stock price
app.put("/watchlist/:symbol", async (req, res) => {
  try {
    const { symbol } = req.params;
    const { 
      price, 
      change, 
      changePercent, 
      volume,
      lastUpdated = new Date()
    } = req.body;

    if (!symbol || !price) {
      return res.status(400).json({ 
        message: "Symbol and price are required" 
      });
    }

    const updatedStock = await WatchlistModel.findOneAndUpdate(
      { 
        symbol: symbol.toUpperCase(),
        userId: 'default-user',
        isActive: true
      },
      { 
        price,
        change: change || 0,
        changePercent: changePercent || 0,
        volume: volume || 'N/A',
        lastUpdated
      },
      { new: true }
    );

    if (!updatedStock) {
      return res.status(404).json({ 
        message: "Stock not found in watchlist" 
      });
    }

    res.json({
      message: "Watchlist stock updated successfully",
      updatedStock
    });

  } catch (error) {
    console.error("Update watchlist error:", error);
    res.status(500).json({ 
      message: "Failed to update watchlist stock",
      error: error.message 
    });
  }
});

// ✅ Bulk update watchlist prices (for market data sync)
app.put("/watchlist/bulk-update", async (req, res) => {
  try {
    const { updates } = req.body; // Array of {symbol, price, change, changePercent, volume}

    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ 
        message: "Updates array is required" 
      });
    }

    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { 
          symbol: update.symbol.toUpperCase(),
          userId: 'default-user',
          isActive: true
        },
        update: {
          price: update.price,
          change: update.change || 0,
          changePercent: update.changePercent || 0,
          volume: update.volume || 'N/A',
          lastUpdated: new Date()
        }
      }
    }));

    const result = await WatchlistModel.bulkWrite(bulkOps);

    res.json({
      message: "Watchlist bulk update completed",
      modifiedCount: result.modifiedCount,
      matchedCount: result.matchedCount
    });

  } catch (error) {
    console.error("Bulk update watchlist error:", error);
    res.status(500).json({ 
      message: "Failed to bulk update watchlist",
      error: error.message 
    });
  }
});

// ✅ Health check endpoint
app.get("/health", async (req, res) => {
  try {
    // Test database connection
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' : 'disconnected';
    
    res.json({ 
      status: "OK", 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        status: dbStatus,
        readyState: dbState
      }
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// ✅ Auto-Trade Service Control Endpoints
app.get("/autoTrade/status", (req, res) => {
  try {
    const status = autoTradeService.getStatus();
    res.json({
      message: "Auto-trade service status retrieved successfully",
      status
    });
  } catch (error) {
    console.error('Get auto-trade status error:', error);
    res.status(500).json({
      code: 'GET_STATUS_FAILED',
      message: error.message || "Failed to get auto-trade status"
    });
  }
});

app.post("/autoTrade/start", (req, res) => {
  try {
    autoTradeService.start();
    res.json({
      message: "Auto-trade service started successfully",
      status: autoTradeService.getStatus()
    });
  } catch (error) {
    console.error('Start auto-trade service error:', error);
    res.status(500).json({
      code: 'START_SERVICE_FAILED',
      message: error.message || "Failed to start auto-trade service"
    });
  }
});

app.post("/autoTrade/stop", (req, res) => {
  try {
    autoTradeService.stop();
    res.json({
      message: "Auto-trade service stopped successfully",
      status: autoTradeService.getStatus()
    });
  } catch (error) {
    console.error('Stop auto-trade service error:', error);
    res.status(500).json({
      code: 'STOP_SERVICE_FAILED',
      message: error.message || "Failed to stop auto-trade service"
    });
  }
});

app.listen(PORT, () => {
  console.log("App started!");
  mongoose.connect(uri)
    .then(() => {
      console.log("DB started!");
      // Start auto-trade service
      try {
        autoTradeService.start();
        console.log("Auto-trade service started!");
      } catch (error) {
        console.error("Auto-trade service error:", error);
      }
    })
    .catch((error) => {
      console.error("MongoDB connection error:", error);
      console.log("Server is running but database connection failed. Some features may not work.");
    });
});


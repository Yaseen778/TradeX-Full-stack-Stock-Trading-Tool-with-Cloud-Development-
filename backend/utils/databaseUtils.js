const mongoose = require('mongoose');

/**
 * Execute database operations with transaction support if available
 * Falls back to individual operations if transactions are not supported
 */
class DatabaseUtils {
  static async executeWithTransaction(operations) {
    try {
      // Check if we're connected to a replica set or sharded cluster
      const admin = mongoose.connection.db.admin();
      const serverStatus = await admin.serverStatus();
      
      // If we have replica set info, we can use transactions
      if (serverStatus.repl && serverStatus.repl.setName) {
        return await this.executeWithSession(operations);
      } else {
        // Fallback to individual operations for standalone MongoDB
        return await this.executeWithoutSession(operations);
      }
    } catch (error) {
      console.log('Transaction not supported, falling back to individual operations');
      return await this.executeWithoutSession(operations);
    }
  }

  static async executeWithSession(operations) {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      const result = await operations(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async executeWithoutSession(operations) {
    // Execute operations without session (for standalone MongoDB)
    return await operations(null);
  }

  /**
   * Safe bulk write operation
   */
  static async bulkWrite(model, operations) {
    try {
      return await model.bulkWrite(operations);
    } catch (error) {
      console.error('Bulk write error:', error);
      throw error;
    }
  }

  /**
   * Safe find and update operation
   */
  static async findAndUpdate(model, filter, update, options = {}) {
    try {
      return await model.findOneAndUpdate(filter, update, {
        new: true,
        ...options
      });
    } catch (error) {
      console.error('Find and update error:', error);
      throw error;
    }
  }

  /**
   * Safe delete operation
   */
  static async safeDelete(model, filter) {
    try {
      return await model.deleteMany(filter);
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  }
}

module.exports = DatabaseUtils;

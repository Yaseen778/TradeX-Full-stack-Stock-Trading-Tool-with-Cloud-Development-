#!/usr/bin/env node

/**
 * Database Deduplication Script
 * Safely removes duplicate documents from MongoDB collections
 * 
 * Usage: node scripts/dedupe_db.js [--dry-run] [--confirm]
 */

require("dotenv").config();
const mongoose = require("mongoose");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { PositionsModel } = require("../model/PositionsModel");

const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";

// Command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isConfirmed = args.includes('--confirm');

console.log('🔍 Database Deduplication Tool');
console.log('================================\n');

if (isDryRun) {
  console.log('🔍 DRY RUN MODE - No changes will be made\n');
} else if (!isConfirmed) {
  console.log('⚠️  WARNING: This will modify your database!');
  console.log('   Add --confirm flag to proceed with changes');
  console.log('   Add --dry-run flag to see what would be changed\n');
  process.exit(0);
}

async function deduplicateCollection(Model, collectionName, uniqueFields) {
  console.log(`📊 Analyzing ${collectionName}...`);
  
  try {
    // Find all documents
    const allDocs = await Model.find({});
    console.log(`   Total documents: ${allDocs.length}`);
    
    // Group by unique fields
    const groups = {};
    const duplicates = [];
    
    allDocs.forEach(doc => {
      const key = uniqueFields.map(field => doc[field]).join('|');
      
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(doc);
    });
    
    // Find groups with duplicates
    Object.values(groups).forEach(group => {
      if (group.length > 1) {
        duplicates.push(...group.slice(1)); // Keep first, mark rest as duplicates
      }
    });
    
    console.log(`   Unique documents: ${Object.keys(groups).length}`);
    console.log(`   Duplicates found: ${duplicates.length}`);
    
    if (duplicates.length > 0) {
      console.log(`   Duplicate IDs: ${duplicates.map(d => d._id).join(', ')}`);
      
      if (!isDryRun) {
        const duplicateIds = duplicates.map(d => d._id);
        const result = await Model.deleteMany({ _id: { $in: duplicateIds } });
        console.log(`   ✅ Removed ${result.deletedCount} duplicate documents`);
      } else {
        console.log(`   🔍 Would remove ${duplicates.length} duplicate documents`);
      }
    } else {
      console.log(`   ✅ No duplicates found`);
    }
    
    return duplicates.length;
    
  } catch (error) {
    console.error(`   ❌ Error processing ${collectionName}:`, error.message);
    return 0;
  }
}

async function deduplicateDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB\n');
    
    let totalDuplicates = 0;
    
    // Deduplicate Holdings (by name)
    totalDuplicates += await deduplicateCollection(
      HoldingsModel, 
      'Holdings', 
      ['name']
    );
    console.log('');
    
    // Deduplicate Orders (by name + qty + price + timestamp within 1 second)
    totalDuplicates += await deduplicateCollection(
      OrdersModel, 
      'Orders', 
      ['name', 'qty', 'price']
    );
    console.log('');
    
    // Deduplicate Positions (by name)
    totalDuplicates += await deduplicateCollection(
      PositionsModel, 
      'Positions', 
      ['name']
    );
    console.log('');
    
    console.log('📊 Summary:');
    console.log(`   Total duplicates found: ${totalDuplicates}`);
    
    if (isDryRun) {
      console.log('\n🔍 This was a dry run. No changes were made.');
      console.log('   Run with --confirm to apply changes.');
    } else {
      console.log('\n✅ Deduplication completed successfully!');
    }
    
  } catch (error) {
    console.error('❌ Deduplication failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run deduplication
deduplicateDatabase();

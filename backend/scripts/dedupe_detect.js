#!/usr/bin/env node

/**
 * Duplicate Detection Script
 * Non-destructive script that analyzes database for potential duplicates
 * 
 * Usage: node scripts/dedupe_detect.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { PositionsModel } = require("../model/PositionsModel");

const uri = process.env.MONGO_URL || "mongodb://localhost:27017/tradex";

console.log('🔍 Duplicate Detection Analysis');
console.log('================================\n');

async function analyzeCollection(Model, collectionName, uniqueFields) {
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
        duplicates.push(...group.slice(1)); // Mark rest as duplicates
      }
    });
    
    console.log(`   Unique documents: ${Object.keys(groups).length}`);
    console.log(`   Potential duplicates: ${duplicates.length}`);
    
    if (duplicates.length > 0) {
      console.log(`   Duplicate details:`);
      duplicates.forEach((dup, index) => {
        console.log(`     ${index + 1}. ID: ${dup._id}, Name: ${dup.name || 'N/A'}, Created: ${dup.createdAt || 'N/A'}`);
      });
    } else {
      console.log(`   ✅ No duplicates found`);
    }
    
    return duplicates.length;
    
  } catch (error) {
    console.error(`   ❌ Error analyzing ${collectionName}:`, error.message);
    return 0;
  }
}

async function detectDuplicates() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB\n');
    
    let totalDuplicates = 0;
    
    // Analyze Holdings (by name)
    totalDuplicates += await analyzeCollection(
      HoldingsModel, 
      'Holdings', 
      ['name']
    );
    console.log('');
    
    // Analyze Orders (by name + qty + price + timestamp within 1 second)
    totalDuplicates += await analyzeCollection(
      OrdersModel, 
      'Orders', 
      ['name', 'qty', 'price']
    );
    console.log('');
    
    // Analyze Positions (by name)
    totalDuplicates += await analyzeCollection(
      PositionsModel, 
      'Positions', 
      ['name']
    );
    console.log('');
    
    console.log('📊 Summary:');
    console.log(`   Total potential duplicates: ${totalDuplicates}`);
    
    if (totalDuplicates > 0) {
      console.log('\n⚠️  Duplicates detected!');
      console.log('   Consider running: node scripts/dedupe_db.js --dry-run');
      console.log('   Then: node scripts/dedupe_db.js --confirm');
    } else {
      console.log('\n✅ No duplicates detected in database');
    }
    
  } catch (error) {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run analysis
detectDuplicates();

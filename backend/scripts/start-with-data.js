#!/usr/bin/env node

/**
 * Startup script that ensures database has data before starting server
 * This prevents the "empty data" issue
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting TradeX Backend with Data...\n');

// Step 1: Seed the database
console.log('📊 Seeding database...');
const seedProcess = spawn('node', ['seed.js'], {
  cwd: __dirname,
  stdio: 'inherit'
});

seedProcess.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Database seeded successfully!\n');
    
    // Step 2: Start the server
    console.log('🌐 Starting server...');
    const serverProcess = spawn('node', ['index.js'], {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit'
    });
    
    serverProcess.on('close', (code) => {
      console.log(`\n🛑 Server stopped with code ${code}`);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down server...');
      serverProcess.kill('SIGINT');
    });
    
  } else {
    console.error('❌ Database seeding failed!');
    process.exit(1);
  }
});

seedProcess.on('error', (error) => {
  console.error('❌ Error seeding database:', error);
  process.exit(1);
});

const axios = require('axios');

async function testTrade() {
  console.log('🧪 Testing trade functionality...\n');

  try {
    // Test health endpoint first
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:3002/health');
    console.log('✅ Health endpoint working:', healthResponse.data);

    // Test buying a stock
    console.log('\n2. Testing buy stock...');
    const buyResponse = await axios.post('http://localhost:3002/buyStock', {
      symbol: 'TEST',
      name: 'Test Stock',
      price: 100.50,
      qty: 10
    });
    console.log('✅ Buy stock working:', buyResponse.data.message);

    // Test getting holdings
    console.log('\n3. Testing get holdings...');
    const holdingsResponse = await axios.get('http://localhost:3002/allHoldings');
    console.log('✅ Holdings retrieved:', holdingsResponse.data.length, 'holdings');

    // Test getting orders
    console.log('\n4. Testing get orders...');
    const ordersResponse = await axios.get('http://localhost:3002/allOrders');
    console.log('✅ Orders retrieved:', ordersResponse.data.length, 'orders');

    console.log('\n🎉 All trade functionality is working correctly!');

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server is not running. Please start the server with: npm start');
    } else {
      console.log('❌ Error:', error.response?.data || error.message);
    }
  }
}

testTrade();

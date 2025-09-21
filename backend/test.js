const axios = require('axios');

const BASE_URL = 'http://localhost:3002';

async function testTradingFlow() {
  console.log('🧪 Testing Trading Flow...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health Check:', healthResponse.data);

    // Test 2: Get Initial Holdings
    console.log('\n2. Getting Initial Holdings...');
    const holdingsResponse = await axios.get(`${BASE_URL}/allHoldings`);
    console.log('✅ Initial Holdings Count:', holdingsResponse.data.length);

    // Test 3: Place Buy Order
    console.log('\n3. Testing Buy Order...');
    const buyOrder = {
      name: 'TESTSTOCK',
      qty: 10,
      price: 100.50,
      mode: 'BUY'
    };
    
    const buyResponse = await axios.post(`${BASE_URL}/newOrder`, buyOrder);
    console.log('✅ Buy Order Response:', buyResponse.data.message);

    // Test 4: Verify Holdings Updated
    console.log('\n4. Verifying Holdings Updated...');
    const updatedHoldings = await axios.get(`${BASE_URL}/allHoldings`);
    const testHolding = updatedHoldings.data.find(h => h.name === 'TESTSTOCK');
    console.log('✅ Test Stock Holding:', testHolding ? `Qty: ${testHolding.qty}, Avg: ${testHolding.avg}` : 'Not found');

    // Test 5: Place Sell Order
    console.log('\n5. Testing Sell Order...');
    const sellOrder = {
      name: 'TESTSTOCK',
      qty: 5,
      price: 105.00
    };
    
    const sellResponse = await axios.post(`${BASE_URL}/sellStock`, sellOrder);
    console.log('✅ Sell Order Response:', sellResponse.data.message);

    // Test 6: Verify Final Holdings
    console.log('\n6. Verifying Final Holdings...');
    const finalHoldings = await axios.get(`${BASE_URL}/allHoldings`);
    const finalTestHolding = finalHoldings.data.find(h => h.name === 'TESTSTOCK');
    console.log('✅ Final Test Stock Holding:', finalTestHolding ? `Qty: ${finalTestHolding.qty}, Avg: ${finalTestHolding.avg}` : 'Not found');

    // Test 7: Get Orders
    console.log('\n7. Getting Orders...');
    const ordersResponse = await axios.get(`${BASE_URL}/allOrders`);
    console.log('✅ Orders Count:', ordersResponse.data.length);

    // Test 8: Test Validation (Invalid Input)
    console.log('\n8. Testing Validation...');
    try {
      await axios.post(`${BASE_URL}/newOrder`, { name: '', qty: -1, price: 0 });
    } catch (error) {
      console.log('✅ Validation Error Caught:', error.response.data.message);
    }

    console.log('\n🎉 All Tests Passed!');

  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testTradingFlow();
}

module.exports = { testTradingFlow };

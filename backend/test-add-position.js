const axios = require('axios');

async function testAddPosition() {
  try {
    console.log('Testing addToPositions endpoint...');
    
    const testData = {
      name: "Test Stock",
      product: "CNC",
      qty: 1,
      price: 100,
      autoBuyEnabled: false,
      autoSellEnabled: false,
      buyTargetPrice: 0,
      sellTargetPrice: 0,
      autoBuyQuantity: 0
    };
    
    console.log('Sending request:', testData);
    
    const response = await axios.post('http://localhost:3002/addToPositions', testData);
    
    console.log('Success! Response:', response.data);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAddPosition();

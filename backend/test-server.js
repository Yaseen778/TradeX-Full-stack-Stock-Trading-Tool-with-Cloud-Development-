const axios = require('axios');

async function testServer() {
  console.log('🧪 Testing if server is running...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:3002/health');
    console.log('✅ Health endpoint working:', healthResponse.data);

    // Test registration endpoint
    console.log('\n2. Testing registration endpoint...');
    const registerResponse = await axios.post('http://localhost:3002/auth/register', {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Registration working:', registerResponse.data.message);

    console.log('\n🎉 Server is working correctly!');

  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server is not running. Please start the server with: npm start');
    } else {
      console.log('❌ Server error:', error.response?.data || error.message);
    }
  }
}

testServer();


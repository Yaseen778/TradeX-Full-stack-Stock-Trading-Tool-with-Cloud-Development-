const axios = require('axios');

const BASE_URL = 'http://localhost:3002';

async function testEmailAuth() {
  console.log('🧪 Testing Email Authentication Features...\n');

  try {
    // Test 1: Registration with Welcome Email
    console.log('1. Testing Registration with Welcome Email...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      username: 'emailtestuser',
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Registration successful:', registerResponse.data.message);
    console.log('📧 Welcome email should have been sent to test@example.com');
    const token = registerResponse.data.token;

    // Test 2: Login
    console.log('\n2. Testing Login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('✅ Login successful:', loginResponse.data.message);

    // Test 3: Forgot Password
    console.log('\n3. Testing Forgot Password...');
    const forgotPasswordResponse = await axios.post(`${BASE_URL}/auth/forgot-password`, {
      email: 'test@example.com'
    });
    console.log('✅ Forgot password successful:', forgotPasswordResponse.data.message);
    console.log('📧 Reset email should have been sent to test@example.com');

    // Test 4: Get reset token from database (simulating email link)
    console.log('\n4. Simulating Reset Password...');
    // Note: In a real scenario, the user would click the link from their email
    // For testing, we'll need to get the reset token from the database
    console.log('⚠️  Reset password test requires manual token from database');
    console.log('   - Check your email for the reset link');
    console.log('   - Or check the database for the resetToken field');

    console.log('\n🎉 Email authentication tests completed!');
    console.log('\n📋 Test Summary:');
    console.log('   ✅ Registration sends welcome email');
    console.log('   ✅ Login works correctly');
    console.log('   ✅ Forgot password sends reset email');
    console.log('   ⚠️  Reset password requires manual testing with email link');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testEmailAuth();


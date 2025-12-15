// Test script để debug register API
import axios from 'axios';

const testRegister = async () => {
  try {
    console.log('🧪 Testing register API...');
    
    const response = await axios.post('http://localhost:5000/api/users/register', {
      name: 'Test User',
      email: 'testuser' + Date.now() + '@example.com',
      password: 'password123'
    });
    
    console.log('✅ Success:', response.data);
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('Full error:', error);
  }
};

testRegister();

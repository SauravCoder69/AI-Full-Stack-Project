// Simple test script to verify API endpoints
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testAPI() {
  try {
    console.log('🧪 Testing EduLearn API...\n');

    // Test health check
    console.log('1. Testing health check...');
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ Health check:', healthResponse.data.message);

    // Test user registration
    console.log('\n2. Testing user registration...');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123456',
      grade: 'Grade 11'
    };

    try {
      const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, registerData);
      console.log('✅ Registration successful:', registerResponse.data.message);
      
      const token = registerResponse.data.data.token;
      
      // Test getting current user
      console.log('\n3. Testing get current user...');
      const userResponse = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ User data retrieved:', userResponse.data.data.user.name);

      // Test getting courses
      console.log('\n4. Testing get courses...');
      const coursesResponse = await axios.get(`${API_BASE_URL}/courses`);
      console.log('✅ Courses retrieved:', coursesResponse.data.data.courses.length, 'courses');

      // Test getting AI models
      console.log('\n5. Testing get AI models...');
      const modelsResponse = await axios.get(`${API_BASE_URL}/ai/models`);
      console.log('✅ AI models retrieved:', modelsResponse.data.data.models.length, 'models');

      // Test getting FAQ
      console.log('\n6. Testing get FAQ...');
      const faqResponse = await axios.get(`${API_BASE_URL}/contact/faq`);
      console.log('✅ FAQ retrieved:', faqResponse.data.data.faqs.length, 'questions');

      console.log('\n🎉 All API tests passed!');

    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        console.log('ℹ️  User already exists, testing login instead...');
        
        // Test login
        const loginData = {
          email: 'test@example.com',
          password: 'test123456'
        };
        
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
        console.log('✅ Login successful:', loginResponse.data.message);
      } else {
        throw error;
      }
    }

  } catch (error) {
    console.error('❌ API test failed:', error.response?.data || error.message);
  }
}

// Run the test
testAPI();

// Simple API test to verify backend endpoints
const BASE_URL = 'http://localhost:5001/api';

async function makeRequest(method, endpoint, body = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) options.body = JSON.stringify(body);

    console.log(`\n📡 ${method} ${endpoint}`);
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      console.error(`❌ Error ${response.status}:`, data.message);
      return null;
    }

    console.log(`✅ Success:`, data);
    return data;
  } catch (error) {
    console.error(`❌ Request failed:`, error.message);
    return null;
  }
}

async function runTests() {
  console.log('🧪 MedSage Backend API Tests\n');

  // Test 1: Signup
  console.log('Test 1: Create New User (Signup)');
  const signupData = {
    email: 'newuser@example.com',
    password: 'newpass123',
    full_name: 'New User',
    age: 30,
    gender: 'male',
    weight_kg: 80,
    height_cm: 180,
    health_goal: 'maintenance',
    smoking: 'never',
    alcohol: 'occasional',
    exercise_frequency: '3-4/week',
    meal_preference: 'non-veg'
  };
  
  const signupRes = await makeRequest('POST', '/auth/signup', signupData);
  let token = signupRes?.token;
  let userId = signupRes?.user_id;

  if (!token) {
    // Test 2: Login with existing test account
    console.log('\n\nTest 2: Login with Test Account');
    const loginRes = await makeRequest('POST', '/auth/login', {
      email: 'testuser@example.com',
      password: 'test123'
    });
    token = loginRes?.token;
    userId = loginRes?.user_id;
  } else {
    console.log(`\n✨ New user created and logged in with token: ${token.substring(0, 20)}...`);
  }

  // Test 3: Get Profile
  if (token) {
    console.log('\n\nTest 3: Get User Profile');
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    try {
      const response = await fetch(`${BASE_URL}/profile`, { headers });
      const data = await response.json();
      if (response.ok) {
        console.log(`✅ Profile retrieved:`, {
          email: data.profile?.email,
          full_name: data.profile?.full_name,
          age: data.profile?.age,
          health_goal: data.profile?.health_goal
        });
      } else {
        console.error(`❌ Error:`, data.message);
      }
    } catch (error) {
      console.error(`❌ Request failed:`, error.message);
    }

    // Test 4: Log Water
    console.log('\n\nTest 4: Log Water Intake');
    try {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };
      const response = await fetch(`${BASE_URL}/water`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ amount: 250 })
      });
      const data = await response.json();
      if (response.ok) {
        console.log(`✅ Water logged:`, {
          total_ml: data.log?.total_ml,
          target_ml: data.log?.target_ml
        });
      } else {
        console.error(`❌ Error:`, data.message);
      }
    } catch (error) {
      console.error(`❌ Request failed:`, error.message);
    }
  }

  console.log('\n\n✅ All tests completed!');
}

// Run tests
runTests().catch(console.error);

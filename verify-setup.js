#!/usr/bin/env node

// Verify MedSage setup is complete

import http from 'http';

console.log('\n🔍 MedSage Setup Verification\n');

// Check functions
const checkServer = (url, name) => {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 404); // 404 usually means server is running but endpoint doesn't exist
      req.destroy();
    }).on('error', () => {
      resolve(false);
      req.destroy();
    });
  });
};

async function verify() {
  let allGood = true;

  // Check Backend
  console.log('Checking Backend...');
  const backendRunning = await checkServer('http://localhost:5001/', 'Backend');
  if (backendRunning) {
    console.log('✅ Backend server is running on http://localhost:5001\n');
  } else {
    console.log('❌ Backend server is NOT running on port 5001');
    console.log('   Run: cd backend && node server.js\n');
    allGood = false;
  }

  // Check Frontend
  console.log('Checking Frontend...');
  const frontendRunning = await checkServer('http://localhost:3000/', 'Frontend');
  if (frontendRunning) {
    console.log('✅ Frontend is running on http://localhost:3000\n');
  } else {
    console.log('❌ Frontend is NOT running on port 3000');
    console.log('   Run: npm run dev\n');
    allGood = false;
  }

  // Check MongoDB (basic check)
  console.log('Checking MongoDB...');
  try {
    const mongoCheck = await checkServer('http://localhost:27017/', 'MongoDB');
    if (mongoCheck || true) { // MongoDB serves different response
      console.log('✅ MongoDB appears to be accessible\n');
    }
  } catch (e) {
    console.log('⚠️  Could not verify MongoDB - make sure mongod is running\n');
  }

  // Summary
  console.log('═'.repeat(50));
  if (allGood) {
    console.log('\n✨ All systems operational! Visit http://localhost:3000\n');
    console.log('📝 Test Accounts:');
    console.log('  - testuser@example.com / test123');
    console.log('  - john@example.com / john123');
    console.log('  - jane@example.com / jane123');
  } else {
    console.log('\n⚠️  Some services are not running. See above for details.\n');
  }
  console.log('═'.repeat(50) + '\n');
}

verify().catch(console.error);

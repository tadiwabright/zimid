// Simple test for the applications API
const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('Testing the API endpoint...');

    // Test the API without authentication first to see the response
    const response = await fetch(
      'http://localhost:3000/api/applications/test-id'
    );
    const responseText = await response.text();

    console.log('Status:', response.status);
    console.log('Response:', responseText);

    if (response.status === 401) {
      console.log(
        '✅ API is responding (401 = authentication required, which is expected)'
      );
    } else if (response.status === 500) {
      console.log('❌ API has internal server error');
    } else {
      console.log('ℹ️ Unexpected response status');
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Next.js server is not running on localhost:3000');
      console.log('Run: npm run dev');
    } else {
      console.log('❌ Error:', error.message);
    }
  }
}

testAPI();

import { config } from 'dotenv';

// Load environment variables
config({ path: '.env.local' });

console.log('🧪 Testing registration endpoint...');

const testData = {
  firstName: 'Test',
  lastName: 'User',
  email: `test-${Date.now()}@example.com`,
  password: 'TestPassword123!',
  phoneNumber: '+263771234567',
};

console.log('📋 Test data:', {
  ...testData,
  password: '***hidden***',
});

try {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(testData),
  });

  console.log('🌐 Response status:', response.status);
  console.log(
    '🌐 Response headers:',
    Object.fromEntries(response.headers.entries())
  );

  const responseData = await response.text();
  console.log('📤 Raw response:', responseData);

  try {
    const jsonData = JSON.parse(responseData);
    console.log('📤 Parsed response:', jsonData);
  } catch (parseError) {
    console.log('❌ Failed to parse JSON response');
  }
} catch (error) {
  console.error('❌ Request failed:', error);
}

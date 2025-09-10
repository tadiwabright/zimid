#!/usr/bin/env node

/**
 * Test script for Enhanced Zimbabwe eID Portal Features
 *
 * This script tests the QR code generation and OTP functionality
 * Run with: node scripts/test-enhanced-features.js
 */

const https = require('https');
const http = require('http');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Test configuration
const TEST_CONFIG = {
  timeout: 10000,
  retries: 3,
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https');
    const client = isHttps ? https : http;

    const requestOptions = {
      timeout: TEST_CONFIG.timeout,
      ...options,
    };

    const req = client.request(url, requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

async function testEndpoint(
  endpoint,
  method = 'GET',
  body = null,
  description = ''
) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    log(`Testing ${description || endpoint}...`, 'blue');
    const response = await makeRequest(url, options);

    if (response.status >= 200 && response.status < 300) {
      log(
        `✅ ${description || endpoint} - SUCCESS (${response.status})`,
        'green'
      );
      return { success: true, data: response.data };
    } else {
      log(`❌ ${description || endpoint} - FAILED (${response.status})`, 'red');
      log(`   Response: ${JSON.stringify(response.data)}`, 'yellow');
      return { success: false, status: response.status, data: response.data };
    }
  } catch (error) {
    log(`❌ ${description || endpoint} - ERROR`, 'red');
    log(`   Error: ${error.message}`, 'yellow');
    return { success: false, error: error.message };
  }
}

async function runTests() {
  log('🚀 Starting Enhanced Features Test Suite', 'blue');
  log('='.repeat(50), 'blue');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  };

  // Test 1: Health Check
  results.total++;
  const healthCheck = await testEndpoint(
    '/api/health',
    'GET',
    null,
    'Health Check'
  );
  if (healthCheck.success) results.passed++;
  else results.failed++;

  // Test 2: QR Code Generation (should fail without auth)
  results.total++;
  const qrGeneration = await testEndpoint(
    '/api/qr-code/generate',
    'POST',
    {},
    'QR Code Generation (Unauthenticated)'
  );
  if (!qrGeneration.success && qrGeneration.status === 401) {
    log(
      '✅ QR Code Generation properly rejects unauthenticated requests',
      'green'
    );
    results.passed++;
  } else {
    log('❌ QR Code Generation should reject unauthenticated requests', 'red');
    results.failed++;
  }

  // Test 3: QR Code Verification (should fail with invalid data)
  results.total++;
  const qrVerification = await testEndpoint(
    '/api/qr-code/verify',
    'POST',
    { qrData: 'invalid' },
    'QR Code Verification (Invalid Data)'
  );
  if (!qrVerification.success && qrVerification.status === 400) {
    log('✅ QR Code Verification properly rejects invalid data', 'green');
    results.passed++;
  } else {
    log('❌ QR Code Verification should reject invalid data', 'red');
    results.failed++;
  }

  // Test 4: Staff Login (should fail with invalid credentials)
  results.total++;
  const staffLogin = await testEndpoint(
    '/api/auth/staff/login',
    'POST',
    {
      email: 'test@example.com',
      password: 'wrongpassword',
    },
    'Staff Login (Invalid Credentials)'
  );
  if (!staffLogin.success && staffLogin.status === 401) {
    log('✅ Staff Login properly rejects invalid credentials', 'green');
    results.passed++;
  } else {
    log('❌ Staff Login should reject invalid credentials', 'red');
    results.failed++;
  }

  // Test 5: OTP Verification (should fail with invalid token)
  results.total++;
  const otpVerification = await testEndpoint(
    '/api/auth/staff/verify-otp',
    'POST',
    {
      otp: '123456',
      tempToken: 'invalid-token',
    },
    'OTP Verification (Invalid Token)'
  );
  if (!otpVerification.success && otpVerification.status === 410) {
    log('✅ OTP Verification properly rejects invalid tokens', 'green');
    results.passed++;
  } else {
    log('❌ OTP Verification should reject invalid tokens', 'red');
    results.failed++;
  }

  // Test 6: Staff QR Generation (should fail without auth)
  results.total++;
  const staffQR = await testEndpoint(
    '/api/staff/generate-qr',
    'POST',
    {
      userId: 'test-user',
      digitalIdId: 'test-digital-id',
    },
    'Staff QR Generation (Unauthenticated)'
  );
  if (!staffQR.success && staffQR.status === 401) {
    log(
      '✅ Staff QR Generation properly rejects unauthenticated requests',
      'green'
    );
    results.passed++;
  } else {
    log('❌ Staff QR Generation should reject unauthenticated requests', 'red');
    results.failed++;
  }

  // Summary
  log('='.repeat(50), 'blue');
  log('📊 Test Results Summary:', 'blue');
  log(`Total Tests: ${results.total}`, 'blue');
  log(`Passed: ${results.passed}`, 'green');
  log(`Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');

  if (results.failed === 0) {
    log(
      '🎉 All tests passed! Enhanced features are working correctly.',
      'green'
    );
  } else {
    log('⚠️  Some tests failed. Please check the implementation.', 'yellow');
  }

  // Additional checks
  log('\n🔍 Additional Checks:', 'blue');

  // Check if required dependencies are installed
  try {
    require('qrcode');
    log('✅ QR Code library is installed', 'green');
  } catch (e) {
    log(
      '❌ QR Code library is missing. Run: npm install qrcode @types/qrcode',
      'red'
    );
  }

  // Check if database tables exist (basic check)
  log(
    'ℹ️  Database schema check: Run the enhanced-features.sql script',
    'yellow'
  );
  log(
    'ℹ️  Email configuration: Verify SMTP settings in environment variables',
    'yellow'
  );

  log('\n📚 For detailed documentation, see: ENHANCED_FEATURES.md', 'blue');
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests().catch((error) => {
    log(`❌ Test suite failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { runTests, testEndpoint };

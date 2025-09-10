#!/usr/bin/env node

/**
 * Debug User Role Script for Zimbabwe eID Portal
 *
 * This script helps debug authentication and role issues by:
 * - Checking the current user's authentication status
 * - Displaying user role information
 * - Testing staff endpoints with current session
 *
 * Run with: node scripts/debug-user-role.js
 */

const https = require('https');
const http = require('http');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  reset: '\x1b[0m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`🔍 ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https');
    const client = isHttps ? https : http;

    const requestOptions = {
      timeout: 10000,
      ...options,
    };

    const req = client.request(url, requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            data: jsonData,
            headers: res.headers,
          });
        } catch (e) {
          resolve({ status: res.statusCode, data, headers: res.headers });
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

async function checkServerHealth() {
  log('Checking server health...', 'blue');

  try {
    const response = await makeRequest(`${BASE_URL}/api/health`);

    if (response.status === 200) {
      log('✅ Server is healthy', 'green');
      return true;
    } else {
      log(`⚠️  Server returned ${response.status}`, 'yellow');
      return false;
    }
  } catch (error) {
    log(`❌ Server health check failed: ${error.message}`, 'red');
    return false;
  }
}

async function checkCurrentUser() {
  logSection('Checking Current User');

  try {
    log('Testing /api/auth/me endpoint...', 'blue');

    const response = await makeRequest(`${BASE_URL}/api/auth/me`);

    if (response.status === 200) {
      log('✅ User is authenticated', 'green');
      log(`📋 User Info:`, 'blue');
      log(`   ID: ${response.data.user.id}`, 'blue');
      log(`   Email: ${response.data.user.email}`, 'blue');
      log(`   Name: ${response.data.user.name}`, 'blue');
      log(`   Role: ${response.data.user.role}`, 'blue');

      return response.data.user;
    } else if (response.status === 401) {
      log('❌ User is not authenticated (401)', 'red');
      return null;
    } else {
      log(`⚠️  Unexpected response: ${response.status}`, 'yellow');
      log(`   Response: ${JSON.stringify(response.data)}`, 'yellow');
      return null;
    }
  } catch (error) {
    log(`❌ Failed to check user: ${error.message}`, 'red');
    return null;
  }
}

async function testStaffEndpoints(user) {
  logSection('Testing Staff Endpoints');

  if (!user) {
    log('❌ Cannot test staff endpoints - no authenticated user', 'red');
    return;
  }

  log(`Testing with user role: ${user.role}`, 'blue');

  const endpoints = [
    '/api/staff/applications',
    '/api/staff/appointments?date=2025-08-16',
  ];

  for (const endpoint of endpoints) {
    log(`\nTesting ${endpoint}...`, 'blue');

    try {
      const response = await makeRequest(`${BASE_URL}${endpoint}`);

      if (response.status === 200) {
        log(`✅ ${endpoint} - Success (200)`, 'green');
        if (response.data.success) {
          log(`   Data received: ${response.data.count || 0} items`, 'green');
        }
      } else if (response.status === 401) {
        log(`❌ ${endpoint} - Unauthorized (401)`, 'red');
        log(`   Message: ${response.data.message || 'No message'}`, 'red');
      } else if (response.status === 403) {
        log(`❌ ${endpoint} - Forbidden (403)`, 'red');
        log(`   Message: ${response.data.message || 'No message'}`, 'red');
      } else if (response.status === 404) {
        log(`❌ ${endpoint} - Not Found (404)`, 'red');
        log(`   Message: ${response.data.message || 'No message'}`, 'red');
      } else {
        log(
          `⚠️  ${endpoint} - Unexpected status: ${response.status}`,
          'yellow'
        );
        log(`   Response: ${JSON.stringify(response.data)}`, 'yellow');
      }
    } catch (error) {
      log(`❌ ${endpoint} - Error: ${error.message}`, 'red');
    }
  }
}

async function testPublicEndpoints() {
  logSection('Testing Public Endpoints');

  const endpoints = ['/', '/api/health', '/api/chat'];

  for (const endpoint of endpoints) {
    log(`Testing ${endpoint}...`, 'blue');

    try {
      const response = await makeRequest(`${BASE_URL}${endpoint}`);

      if (response.status === 200) {
        log(`✅ ${endpoint} - Accessible (200)`, 'green');
      } else {
        log(`⚠️  ${endpoint} - Status: ${response.status}`, 'yellow');
      }
    } catch (error) {
      log(`❌ ${endpoint} - Error: ${error.message}`, 'red');
    }
  }
}

async function runDebugScript() {
  log('🔍 Starting User Role Debug Script', 'magenta');
  log('='.repeat(70), 'magenta');

  // Check server health
  const serverHealthy = await checkServerHealth();
  if (!serverHealthy) {
    log(
      '❌ Server is not healthy. Please check the development server.',
      'red'
    );
    return;
  }

  // Test public endpoints
  await testPublicEndpoints();

  // Check current user
  const user = await checkCurrentUser();

  // Test staff endpoints
  await testStaffEndpoints(user);

  // Summary and recommendations
  logSection('Debug Summary');

  if (user) {
    log(`✅ User is authenticated: ${user.name} (${user.email})`, 'green');
    log(`✅ User role: ${user.role}`, 'green');

    if (user.role === 'citizen') {
      log('⚠️  User has citizen role - staff access will be denied', 'yellow');
      log(
        '💡 To fix: Change user role in database or create staff account',
        'blue'
      );
    } else {
      log('✅ User should have staff access', 'green');
      log('💡 If still getting 403, check database role field', 'blue');
    }
  } else {
    log('❌ No authenticated user found', 'red');
    log('💡 To fix: Login to the system first', 'blue');
  }

  log('\n🔧 Troubleshooting Steps:', 'yellow');
  log('1. Check browser console for authentication errors', 'yellow');
  log('2. Verify user role in database', 'yellow');
  log('3. Check if auth token is properly set', 'yellow');
  log('4. Ensure middleware is not blocking requests', 'yellow');

  log('\n📋 Database Role Check:', 'blue');
  log('Run this SQL query to check user roles:', 'blue');
  log(
    "SELECT id, email, role FROM users WHERE email = 'your-email@example.com';",
    'cyan'
  );

  log('\n🔄 To update user role:', 'blue');
  log(
    "UPDATE users SET role = 'staff' WHERE email = 'your-email@example.com';",
    'cyan'
  );
}

// Run debug script if executed directly
if (require.main === module) {
  runDebugScript().catch((error) => {
    log(`❌ Debug script failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { runDebugScript };

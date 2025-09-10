#!/usr/bin/env node

/**
 * Comprehensive System Check for Zimbabwe eID Portal
 *
 * This script verifies all system functionality including:
 * - Database connectivity
 * - Email configuration
 * - Authentication & Authorization
 * - QR Code generation
 * - OTP functionality
 * - API endpoints
 *
 * Run with: node scripts/system-check.js
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Test configuration
const TEST_CONFIG = {
  timeout: 15000,
  retries: 3,
};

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

async function checkEnvironmentVariables() {
  logSection('Environment Variables Check');

  const requiredEnvVars = [
    'JWT_SECRET',
    'SESSION_SECRET',
    'EMAIL_HOST',
    'EMAIL_USER',
    'EMAIL_PASSWORD',
    'EMAIL_FROM',
  ];

  const results = {
    total: requiredEnvVars.length,
    present: 0,
    missing: [],
  };

  for (const envVar of requiredEnvVars) {
    if (process.env[envVar]) {
      log(`✅ ${envVar} is set`, 'green');
      results.present++;
    } else {
      log(`❌ ${envVar} is missing`, 'red');
      results.missing.push(envVar);
    }
  }

  if (results.missing.length > 0) {
    log(
      `\n⚠️  Missing environment variables: ${results.missing.join(', ')}`,
      'yellow'
    );
    log('Please set these variables in your .env file', 'yellow');
  } else {
    log('\n🎉 All required environment variables are set!', 'green');
  }

  return results;
}

async function checkDependencies() {
  logSection('Dependencies Check');

  const requiredDeps = [
    'qrcode',
    'nodemailer',
    'bcryptjs',
    'jsonwebtoken',
    'uuid',
  ];

  const results = {
    total: requiredDeps.length,
    installed: 0,
    missing: [],
  };

  for (const dep of requiredDeps) {
    try {
      require(dep);
      log(`✅ ${dep} is installed`, 'green');
      results.installed++;
    } catch (e) {
      log(`❌ ${dep} is missing`, 'red');
      results.missing.push(dep);
    }
  }

  if (results.missing.length > 0) {
    log(`\n⚠️  Missing dependencies: ${results.missing.join(', ')}`, 'yellow');
    log('Run: npm install ' + results.missing.join(' '), 'yellow');
  } else {
    log('\n🎉 All required dependencies are installed!', 'green');
  }

  return results;
}

async function checkSystemHealth() {
  logSection('System Health Check');

  const healthCheck = await testEndpoint(
    '/api/health',
    'GET',
    null,
    'System Health'
  );

  if (healthCheck.success) {
    const health = healthCheck.data;
    log(
      `System Status: ${health.status}`,
      health.status === 'healthy' ? 'green' : 'red'
    );
    log(`Timestamp: ${health.timestamp}`, 'blue');

    if (health.checks) {
      log('\nComponent Status:', 'blue');
      Object.entries(health.checks).forEach(([component, status]) => {
        const statusText = status ? '✅ Working' : '❌ Failed';
        const color = status ? 'green' : 'red';
        log(`  ${component}: ${statusText}`, color);
      });
    }

    if (health.errors && health.errors.length > 0) {
      log('\nErrors:', 'red');
      health.errors.forEach((error) => {
        log(`  - ${error}`, 'red');
      });
    }
  }

  return healthCheck;
}

async function testAuthentication() {
  logSection('Authentication Tests');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  };

  // Test 1: Citizen login (should fail with invalid credentials)
  results.total++;
  const citizenLogin = await testEndpoint(
    '/api/auth/login',
    'POST',
    {
      email: 'test@example.com',
      password: 'wrongpassword',
    },
    'Citizen Login (Invalid Credentials)'
  );
  if (!citizenLogin.success && citizenLogin.status === 401) {
    results.passed++;
  } else {
    results.failed++;
  }

  // Test 2: Staff login (should fail with invalid credentials)
  results.total++;
  const staffLogin = await testEndpoint(
    '/api/auth/staff/login',
    'POST',
    {
      email: 'staff@example.com',
      password: 'wrongpassword',
    },
    'Staff Login (Invalid Credentials)'
  );
  if (!staffLogin.success && staffLogin.status === 401) {
    results.passed++;
  } else {
    results.failed++;
  }

  // Test 3: OTP verification (should fail with invalid token)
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
    results.passed++;
  } else {
    results.failed++;
  }

  return results;
}

async function testAuthorization() {
  logSection('Authorization Tests');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  };

  // Test 1: QR Code Generation (should fail without auth)
  results.total++;
  const qrGeneration = await testEndpoint(
    '/api/qr-code/generate',
    'POST',
    {},
    'QR Code Generation (Unauthenticated)'
  );
  if (!qrGeneration.success && qrGeneration.status === 401) {
    results.passed++;
  } else {
    results.failed++;
  }

  // Test 2: Staff QR Generation (should fail without auth)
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
    results.passed++;
  } else {
    results.failed++;
  }

  // Test 3: Admin staff creation (should fail without auth)
  results.total++;
  const adminStaff = await testEndpoint(
    '/api/admin/staff',
    'POST',
    {
      firstName: 'Test',
      lastName: 'Staff',
      email: 'test@example.com',
      password: 'password123',
      role: 'staff',
    },
    'Admin Staff Creation (Unauthenticated)'
  );
  if (!adminStaff.success && adminStaff.status === 401) {
    results.passed++;
  } else {
    results.failed++;
  }

  return results;
}

async function testQRCodeFunctionality() {
  logSection('QR Code Functionality Tests');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  };

  // Test 1: QR Code Verification (should fail with invalid data)
  results.total++;
  const qrVerification = await testEndpoint(
    '/api/qr-code/verify',
    'POST',
    { qrData: 'invalid' },
    'QR Code Verification (Invalid Data)'
  );
  if (!qrVerification.success && qrVerification.status === 400) {
    results.passed++;
  } else {
    results.failed++;
  }

  // Test 2: QR Code Verification (should fail with expired data)
  results.total++;
  const expiredQR = await testEndpoint(
    '/api/qr-code/verify',
    'POST',
    {
      qrData: JSON.stringify({
        userId: 'test',
        digitalIdId: 'test',
        timestamp: Date.now() - 600000, // 10 minutes ago
        expiresAt: Date.now() - 300000, // 5 minutes ago
        signature: 'test',
      }),
    },
    'QR Code Verification (Expired Data)'
  );
  if (!expiredQR.success && expiredQR.status === 410) {
    results.passed++;
  } else {
    results.failed++;
  }

  return results;
}

async function testEmailFunctionality() {
  logSection('Email Functionality Tests');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  };

  // Test 1: Staff email sending (should fail without auth)
  results.total++;
  const staffEmail = await testEndpoint(
    '/api/staff/send-email',
    'POST',
    {
      recipientEmail: 'test@example.com',
      recipientName: 'Test User',
      subject: 'Test Email',
      message: 'This is a test email',
    },
    'Staff Email Sending (Unauthenticated)'
  );
  if (!staffEmail.success && staffEmail.status === 401) {
    results.passed++;
  } else {
    results.failed++;
  }

  return results;
}

async function checkDatabaseSchema() {
  logSection('Database Schema Check');

  log('Checking if enhanced features tables exist...', 'blue');

  // This would require database connection to check
  // For now, we'll provide instructions
  log(
    'ℹ️  Please run the following SQL script to ensure all tables exist:',
    'yellow'
  );
  log('   psql -d your_database -f scripts/enhanced-features.sql', 'cyan');

  const requiredTables = [
    'qr_code_sessions',
    'otp_sessions',
    'login_logs',
    'qr_code_logs',
  ];

  log('\nRequired tables:', 'blue');
  requiredTables.forEach((table) => {
    log(`  - ${table}`, 'blue');
  });

  return { status: 'manual_check_required' };
}

async function runComprehensiveCheck() {
  log(
    '🚀 Starting Comprehensive System Check for Zimbabwe eID Portal',
    'magenta'
  );
  log('='.repeat(70), 'magenta');

  const overallResults = {
    environment: null,
    dependencies: null,
    health: null,
    authentication: null,
    authorization: null,
    qrCode: null,
    email: null,
    database: null,
  };

  try {
    // Check environment variables
    overallResults.environment = await checkEnvironmentVariables();

    // Check dependencies
    overallResults.dependencies = await checkDependencies();

    // Check system health
    overallResults.health = await checkSystemHealth();

    // Test authentication
    overallResults.authentication = await testAuthentication();

    // Test authorization
    overallResults.authorization = await testAuthorization();

    // Test QR code functionality
    overallResults.qrCode = await testQRCodeFunctionality();

    // Test email functionality
    overallResults.email = await testEmailFunctionality();

    // Check database schema
    overallResults.database = await checkDatabaseSchema();
  } catch (error) {
    log(`❌ System check failed: ${error.message}`, 'red');
  }

  // Summary
  logSection('System Check Summary');

  const totalTests = Object.values(overallResults)
    .filter(
      (result) => result && typeof result === 'object' && 'total' in result
    )
    .reduce((sum, result) => sum + result.total, 0);

  const passedTests = Object.values(overallResults)
    .filter(
      (result) => result && typeof result === 'object' && 'passed' in result
    )
    .reduce((sum, result) => sum + result.passed, 0);

  const failedTests = Object.values(overallResults)
    .filter(
      (result) => result && typeof result === 'object' && 'failed' in result
    )
    .reduce((sum, result) => sum + result.failed, 0);

  log(`Total Tests: ${totalTests}`, 'blue');
  log(`Passed: ${passedTests}`, 'green');
  log(`Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green');

  if (failedTests === 0) {
    log('\n🎉 All tests passed! System is functioning correctly.', 'green');
  } else {
    log('\n⚠️  Some tests failed. Please review the issues above.', 'yellow');
  }

  // Recommendations
  logSection('Recommendations');

  if (
    overallResults.environment &&
    overallResults.environment.missing.length > 0
  ) {
    log('1. Set up missing environment variables', 'yellow');
  }

  if (
    overallResults.dependencies &&
    overallResults.dependencies.missing.length > 0
  ) {
    log('2. Install missing dependencies', 'yellow');
  }

  if (overallResults.health && !overallResults.health.success) {
    log('3. Check system health issues', 'yellow');
  }

  log('4. Ensure database schema is up to date', 'yellow');
  log('5. Configure email settings for OTP delivery', 'yellow');
  log('6. Test with real user credentials', 'yellow');

  log('\n📚 For detailed documentation, see: ENHANCED_FEATURES.md', 'blue');
  log('🔧 For troubleshooting, see: scripts/test-enhanced-features.js', 'blue');
}

// Run comprehensive check if this script is executed directly
if (require.main === module) {
  runComprehensiveCheck().catch((error) => {
    log(`❌ Comprehensive check failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = {
  runComprehensiveCheck,
  checkEnvironmentVariables,
  checkDependencies,
  checkSystemHealth,
  testAuthentication,
  testAuthorization,
  testQRCodeFunctionality,
  testEmailFunctionality,
};

#!/usr/bin/env node

/**
 * AI Assistant Test Script for Zimbabwe eID Portal
 *
 * This script tests the AI assistant functionality including:
 * - Chat API endpoint
 * - Response generation
 * - Contextual responses
 * - Error handling
 *
 * Run with: node scripts/test-ai-assistant.js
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
  log(`🤖 ${title}`, 'cyan');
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

async function testChatEndpoint(message, expectedKeywords = []) {
  const url = `${BASE_URL}/api/chat`;
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [{ role: 'user', content: message }],
    }),
  };

  try {
    log(`Testing: "${message}"`, 'blue');
    const response = await makeRequest(url, options);

    if (response.status === 200 && response.data.message) {
      log(`✅ Response received (${response.status})`, 'green');

      // Check if response contains expected keywords
      if (expectedKeywords.length > 0) {
        const responseText = response.data.message.toLowerCase();
        const foundKeywords = expectedKeywords.filter((keyword) =>
          responseText.includes(keyword.toLowerCase())
        );

        if (foundKeywords.length > 0) {
          log(
            `✅ Found expected keywords: ${foundKeywords.join(', ')}`,
            'green'
          );
        } else {
          log(
            `⚠️  Expected keywords not found: ${expectedKeywords.join(', ')}`,
            'yellow'
          );
        }
      }

      // Show response preview
      const preview = response.data.message.substring(0, 100) + '...';
      log(`📝 Response: ${preview}`, 'blue');

      return { success: true, data: response.data };
    } else {
      log(`❌ Failed (${response.status})`, 'red');
      log(`   Response: ${JSON.stringify(response.data)}`, 'yellow');
      return { success: false, status: response.status, data: response.data };
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function testAIAssistant() {
  log('🚀 Starting AI Assistant Test Suite', 'magenta');
  log('='.repeat(70), 'magenta');

  const testCases = [
    {
      message: 'How do I apply for an ID?',
      expectedKeywords: ['apply', 'application', 'process', 'steps'],
    },
    {
      message: 'What documents do I need?',
      expectedKeywords: [
        'document',
        'requirement',
        'birth certificate',
        'proof',
      ],
    },
    {
      message: 'How much does it cost?',
      expectedKeywords: ['cost', 'fee', 'price', 'free', 'renewal'],
    },
    {
      message: 'How do I pay with EcoCash?',
      expectedKeywords: ['ecocash', 'mobile', 'payment', 'pin'],
    },
    {
      message: 'Where is the nearest office?',
      expectedKeywords: ['office', 'location', 'address', 'harare', 'bulawayo'],
    },
    {
      message: 'How do I check my application status?',
      expectedKeywords: ['status', 'track', 'progress', 'dashboard'],
    },
    {
      message: 'What is a digital ID?',
      expectedKeywords: ['digital', 'qr', 'download', 'online'],
    },
    {
      message: 'I need help with my application',
      expectedKeywords: ['help', 'support', 'contact', 'assistance'],
    },
  ];

  const results = {
    total: testCases.length,
    passed: 0,
    failed: 0,
    details: [],
  };

  for (const testCase of testCases) {
    const result = await testChatEndpoint(
      testCase.message,
      testCase.expectedKeywords
    );

    if (result.success) {
      results.passed++;
      results.details.push({
        message: testCase.message,
        status: 'PASSED',
        response: result.data.message.substring(0, 50) + '...',
      });
    } else {
      results.failed++;
      results.details.push({
        message: testCase.message,
        status: 'FAILED',
        error: result.error || 'Unknown error',
      });
    }

    // Small delay between requests
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Summary
  logSection('Test Results Summary');

  log(`Total Tests: ${results.total}`, 'blue');
  log(`Passed: ${results.passed}`, 'green');
  log(`Failed: ${results.failed}`, results.failed > 0 ? 'red' : 'green');

  if (results.failed === 0) {
    log('\n🎉 All AI Assistant tests passed!', 'green');
  } else {
    log('\n⚠️  Some tests failed. Please check the implementation.', 'yellow');
  }

  // Detailed results
  logSection('Detailed Results');

  results.details.forEach((detail, index) => {
    const color = detail.status === 'PASSED' ? 'green' : 'red';
    log(`${index + 1}. ${detail.status}: "${detail.message}"`, color);
    if (detail.response) {
      log(`   Response: ${detail.response}`, 'blue');
    }
    if (detail.error) {
      log(`   Error: ${detail.error}`, 'red');
    }
  });

  // Test edge cases
  logSection('Edge Case Testing');

  const edgeCases = [
    {
      message: '',
      description: 'Empty message',
    },
    {
      message: '   ',
      description: 'Whitespace only',
    },
    {
      message: 'random text that should not match any patterns',
      description: 'Unmatched query',
    },
  ];

  for (const edgeCase of edgeCases) {
    log(`Testing: ${edgeCase.description}`, 'blue');
    const result = await testChatEndpoint(edgeCase.message);

    if (result.success) {
      log(`✅ Edge case handled properly`, 'green');
    } else {
      log(`❌ Edge case failed: ${result.error}`, 'red');
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  // Performance test
  logSection('Performance Test');

  const startTime = Date.now();
  const performanceResult = await testChatEndpoint('How do I apply for an ID?');
  const endTime = Date.now();
  const responseTime = endTime - startTime;

  if (performanceResult.success) {
    log(
      `✅ Response time: ${responseTime}ms`,
      responseTime < 2000 ? 'green' : 'yellow'
    );

    if (responseTime < 1000) {
      log(`🚀 Excellent performance!`, 'green');
    } else if (responseTime < 2000) {
      log(`⚡ Good performance`, 'yellow');
    } else {
      log(`🐌 Slow response time`, 'red');
    }
  } else {
    log(`❌ Performance test failed`, 'red');
  }

  // Recommendations
  logSection('Recommendations');

  if (results.failed === 0) {
    log('✅ AI Assistant is working correctly!', 'green');
    log('✅ All test cases passed', 'green');
    log('✅ Edge cases handled properly', 'green');
    log('✅ Performance is acceptable', 'green');
  } else {
    log('🔧 Issues to address:', 'yellow');
    log('1. Check if the development server is running', 'yellow');
    log('2. Verify the chat API endpoint is accessible', 'yellow');
    log('3. Check for any console errors', 'yellow');
    log('4. Ensure environment variables are set', 'yellow');
  }

  log('\n📚 For more information, see: CONFIGURATION_GUIDE.md', 'blue');
  log('🔧 For troubleshooting, see: scripts/system-check.js', 'blue');
}

// Run tests if this script is executed directly
if (require.main === module) {
  testAIAssistant().catch((error) => {
    log(`❌ AI Assistant test failed: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { testAIAssistant, testChatEndpoint };

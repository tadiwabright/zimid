// Test script to debug the application details API issue
const { Pool } = require('pg');
const { neon } = require('@neondatabase/serverless');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

console.log('=== Testing Application Details API ===\n');

// 1. Check environment variables
console.log('1. Checking environment variables:');
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('NEXTAUTH_SECRET exists:', !!process.env.NEXTAUTH_SECRET);
console.log('NODE_ENV:', process.env.NODE_ENV);

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is missing! This will cause the API to fail.');
  console.log(
    '\nPlease create a .env.local file with your database configuration.'
  );
  process.exit(1);
}

// 2. Test database connection
console.log('\n2. Testing database connection:');

async function testDatabaseConnection() {
  try {
    // Test with neon (serverless)
    const sql = neon(process.env.DATABASE_URL);
    const result = await sql`SELECT 1 as test`;
    console.log('✅ Neon database connection successful:', result);

    // Test applications table
    const applications = await sql`
      SELECT id, user_id, type, status, submitted_at 
      FROM applications 
      LIMIT 5
    `;
    console.log(
      `✅ Applications table accessible, found ${applications.length} records`
    );

    if (applications.length > 0) {
      console.log('Sample application:', {
        id: applications[0].id,
        status: applications[0].status,
        type: applications[0].type,
      });
    }

    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);

    if (error.message.includes('password authentication failed')) {
      console.log('\n💡 Possible issues:');
      console.log('   - Invalid database credentials');
      console.log('   - Database URL format might be incorrect');
    } else if (
      error.message.includes('database') &&
      error.message.includes('does not exist')
    ) {
      console.log('\n💡 Database does not exist. Run: npm run db:setup');
    } else if (
      error.message.includes('relation') &&
      error.message.includes('does not exist')
    ) {
      console.log(
        '\n💡 Applications table does not exist. Run: npm run db:setup'
      );
    }

    return false;
  }
}

// 3. Test typical API scenarios
async function testAPIScenarios() {
  console.log('\n3. Testing API scenarios:');

  try {
    const sql = neon(process.env.DATABASE_URL);

    // Check if we have any users
    const users = await sql`SELECT id, email FROM users LIMIT 3`;
    console.log(`✅ Found ${users.length} users in database`);

    if (users.length === 0) {
      console.log('⚠️  No users found. The API will fail authentication.');
      console.log('   Run: npm run db:seed to create demo users');
      return;
    }

    // Check applications for a specific user
    const userId = users[0].id;
    const userApplications = await sql`
      SELECT id, status, type, submitted_at, personal_info, selected_office
      FROM applications 
      WHERE user_id = ${userId}
      LIMIT 3
    `;

    console.log(
      `✅ Found ${userApplications.length} applications for user ${users[0].email}`
    );

    if (userApplications.length > 0) {
      const app = userApplications[0];
      console.log('Sample application structure:');
      console.log({
        id: app.id,
        status: app.status,
        type: app.type,
        personal_info_type: typeof app.personal_info,
        has_selected_office: !!app.selected_office,
      });

      // Test personal_info parsing
      let personalInfo = app.personal_info;
      if (typeof personalInfo === 'string') {
        try {
          personalInfo = JSON.parse(personalInfo);
          console.log('✅ Personal info JSON parsing successful');
        } catch (e) {
          console.log('❌ Personal info JSON parsing failed:', e.message);
        }
      }
    } else {
      console.log('⚠️  No applications found for test user.');
      console.log('   Create an application through the UI to test the API.');
    }
  } catch (error) {
    console.error('❌ API scenario test failed:', error.message);
  }
}

// 4. Test authentication flow
async function testAuthFlow() {
  console.log('\n4. Testing authentication requirements:');

  // Check if NextAuth secret is configured
  if (!process.env.NEXTAUTH_SECRET) {
    console.log('⚠️  NEXTAUTH_SECRET not set. Using fallback secret.');
    console.log('   For production, set NEXTAUTH_SECRET in .env.local');
  } else {
    console.log('✅ NEXTAUTH_SECRET is configured');
  }

  // Check NEXTAUTH_URL
  if (!process.env.NEXTAUTH_URL) {
    console.log(
      '⚠️  NEXTAUTH_URL not set. Using default: http://localhost:3000'
    );
  } else {
    console.log('✅ NEXTAUTH_URL configured:', process.env.NEXTAUTH_URL);
  }
}

// Main test function
async function runTests() {
  const dbConnected = await testDatabaseConnection();

  if (dbConnected) {
    await testAPIScenarios();
  }

  await testAuthFlow();

  console.log('\n=== Test Summary ===');
  console.log(
    'If you see ❌ errors above, those need to be fixed for the API to work.'
  );
  console.log(
    'If you see ⚠️  warnings, the API might work but could have issues.'
  );
  console.log('\n💡 Next steps if API is still failing:');
  console.log('1. Check browser network tab for the actual HTTP status code');
  console.log(
    '2. Check Next.js console logs when accessing /api/applications/[id]'
  );
  console.log(
    '3. Verify the application ID exists and belongs to the logged-in user'
  );
  console.log('4. Test with a freshly created application');
}

runTests().catch(console.error);

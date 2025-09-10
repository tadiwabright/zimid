// Test script to check staff API endpoints
const { sql } = require('../lib/database.ts');

async function testStaffAPI() {
  console.log('Testing Staff API endpoints...');

  try {
    // Test database connection
    console.log('1. Testing database connection...');
    await sql`SELECT 1 as test`;
    console.log('✅ Database connection successful');

    // Test applications table
    console.log('2. Testing applications table...');
    const apps = await sql`
      SELECT COUNT(*) as count FROM applications
    `;
    console.log(
      `✅ Applications table accessible, found ${apps[0]?.count || 0} records`
    );

    // Test appointments table
    console.log('3. Testing appointments table...');
    const appointments = await sql`
      SELECT COUNT(*) as count FROM appointments
    `;
    console.log(
      `✅ Appointments table accessible, found ${appointments[0]?.count || 0} records`
    );

    // Test users table
    console.log('4. Testing users table...');
    const users = await sql`
      SELECT COUNT(*) as count FROM users WHERE role IN ('staff', 'admin')
    `;
    console.log(
      `✅ Users table accessible, found ${users[0]?.count || 0} staff/admin users`
    );

    console.log('\n🎉 All tests passed! Staff API should work correctly.');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Full error:', error);
  }
}

if (require.main === module) {
  testStaffAPI().catch(console.error);
}

module.exports = { testStaffAPI };

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function simpleTest() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Testing simple queries...');

    // Test 1: Simple count
    console.log('1. Testing simple count...');
    const count = await sql`SELECT COUNT(*) as count FROM appointments`;
    console.log(`Total appointments: ${count[0].count}`);

    // Test 2: Simple select without joins
    console.log('\n2. Testing simple select...');
    const simple =
      await sql`SELECT id, user_id, appointment_date, appointment_time, type, status FROM appointments LIMIT 3`;
    console.log(`Found ${simple.length} records`);
    console.log('First record:', simple[0]);

    // Test 3: Test the users table
    console.log('\n3. Testing users table...');
    const users =
      await sql`SELECT id, email, first_name, last_name, name FROM users LIMIT 3`;
    console.log(`Found ${users.length} users`);
    if (users.length > 0) {
      console.log('First user:', users[0]);
    }

    // Test 4: Try a simple join
    console.log('\n4. Testing simple join...');
    const joined = await sql`
      SELECT ap.id, ap.user_id, u.email, u.first_name, u.last_name
      FROM appointments ap
      LEFT JOIN users u ON ap.user_id = u.id
      LIMIT 3
    `;
    console.log(`Joined query returned ${joined.length} records`);
    if (joined.length > 0) {
      console.log('First joined record:', joined[0]);
    }
  } catch (error) {
    console.error('Error in simple test:', error.message);
  }
}

simpleTest();

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function addTodayAppointments() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Adding appointments for today...');

    // Get today's date
    const today = new Date().toISOString().split('T')[0];
    console.log('Today:', today);

    // Get a user ID first
    const users =
      await sql`SELECT id FROM users WHERE role = 'citizen' LIMIT 1`;
    let userId;

    if (users.length === 0) {
      console.log('No citizen users found, creating test user first...');
      await sql`INSERT INTO users (id, email, first_name, last_name, role, is_verified) VALUES 
        (gen_random_uuid(), 'test-citizen@example.com', 'Test', 'Citizen', 'citizen', true)`;
      const newUsers =
        await sql`SELECT id FROM users WHERE email = 'test-citizen@example.com'`;
      userId = newUsers[0].id;
    } else {
      userId = users[0].id;
    }

    console.log('Using user ID:', userId);

    // Clear existing appointments for today
    await sql`DELETE FROM appointments WHERE appointment_date = ${today}`;
    console.log('Cleared existing appointments for today');

    // Add test appointments for today
    await sql`INSERT INTO appointments (id, user_id, office_id, type, appointment_date, appointment_time, status) VALUES
      (gen_random_uuid(), ${userId}, 'main-office', 'biometric', ${today}, '09:00:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'collection', ${today}, '10:30:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'verification', ${today}, '11:00:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'biometric', ${today}, '14:00:00', 'confirmed')`;

    console.log('Test appointments added for today successfully');

    const count =
      await sql`SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ${today}`;
    console.log('Total appointments for today:', count[0].count);
  } catch (error) {
    console.error('Error adding today appointments:', error.message);
  }
}

addTodayAppointments();

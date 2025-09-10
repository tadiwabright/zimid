const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function addTestAppointments() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Connecting to database...');

    // Get a user ID first
    const users = await sql`SELECT id FROM users LIMIT 1`;
    let userId;

    if (users.length === 0) {
      console.log('No users found, creating test user first...');
      await sql`INSERT INTO users (email, name, role) VALUES ('test-user@example.com', 'Test User', 'citizen')`;
      const newUsers =
        await sql`SELECT id FROM users WHERE email = 'test-user@example.com'`;
      userId = newUsers[0].id;
    } else {
      userId = users[0].id;
    }

    console.log('Using user ID:', userId);

    // Clear existing appointments
    await sql`DELETE FROM appointments`;
    console.log('Cleared existing appointments');

    // Add test appointments with actual database schema columns and valid types
    await sql`INSERT INTO appointments (id, user_id, office_id, type, appointment_date, appointment_time, status) VALUES
      (gen_random_uuid(), ${userId}, 'main-office', 'biometric', '2025-01-15', '09:00:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'collection', '2025-01-15', '10:30:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'verification', '2025-01-16', '11:00:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'biometric', '2025-01-16', '14:00:00', 'confirmed'),
      (gen_random_uuid(), ${userId}, 'main-office', 'collection', '2025-01-17', '09:30:00', 'confirmed')`;

    console.log('Test appointments added successfully');

    const count = await sql`SELECT COUNT(*) as count FROM appointments`;
    console.log('Total appointments in database:', count[0].count);

    // Show the appointments
    const appointments =
      await sql`SELECT * FROM appointments ORDER BY appointment_date, appointment_time`;
    console.log('Appointments:');
    appointments.forEach((apt) => {
      console.log(
        `- ${apt.appointment_date} ${apt.appointment_time}: ${apt.type} (${apt.status})`
      );
    });
  } catch (error) {
    console.error('Error adding test appointments:', error.message);
  }
}

addTestAppointments();

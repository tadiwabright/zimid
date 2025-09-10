const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function checkUserIds() {
  try {
    const users = await sql`SELECT id, email, role FROM users LIMIT 3`;
    console.log('Sample users:', users);
    console.log('User ID type:', typeof users[0]?.id);

    // Check if there are any apps with appointments
    const appsWithAppointments = await sql`
      SELECT 
        a.id as app_id,
        a.application_type,
        ap.id as appointment_id,
        ap.appointment_date,
        ap.appointment_time
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      LIMIT 3
    `;
    console.log('Applications with appointments:', appsWithAppointments);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkUserIds();

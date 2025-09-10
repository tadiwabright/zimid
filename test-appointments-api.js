const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testAppointmentsAPI() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Testing the appointments API query...');

    // Test with the date that has data (2025-01-15)
    const testDate = '2025-01-15';

    console.log(`\nTesting query for date: ${testDate}`);

    const result = await sql`
      SELECT 
        ap.id,
        ap.user_id as "userId",
        ap.application_id as "applicationId",
        COALESCE(
          CASE 
            WHEN u.first_name IS NOT NULL AND u.last_name IS NOT NULL 
            THEN CONCAT(u.first_name, ' ', u.last_name)
            ELSE 'Unknown User'
          END
        ) as "fullName",
        COALESCE(ap.type, 'general') as "type",
        COALESCE(ap.appointment_time::text, '00:00') as "time",
        COALESCE(ap.status, 'pending') as "status",
        ap.appointment_date as "date",
        COALESCE(u.phone, 'N/A') as "phone",
        COALESCE(u.email, 'N/A') as "email"
      FROM appointments ap
      LEFT JOIN users u ON ap.user_id = u.id
      WHERE ap.appointment_date = ${testDate}
      ORDER BY ap.appointment_time ASC, ap.id ASC
      LIMIT 100
    `;

    console.log(
      `Query executed successfully. Found ${result.length} appointments.`
    );

    if (result.length > 0) {
      console.log('\nFirst appointment:');
      console.log(JSON.stringify(result[0], null, 2));

      // Transform like the API does
      const transformed = result.map((apt) => ({
        id: apt.id,
        user_id: apt.userId,
        application_id: apt.applicationId,
        user_name: apt.fullName,
        user_email: apt.email,
        appointment_date: apt.date,
        appointment_time: apt.time,
        purpose: apt.type,
        status: apt.status,
      }));

      console.log('\nTransformed result:');
      console.log(JSON.stringify(transformed[0], null, 2));
    } else {
      console.log('No appointments found for this date.');
    }

    // Also test with today's date
    const today = new Date().toISOString().split('T')[0];
    console.log(`\nTesting with today's date: ${today}`);

    const todayResult = await sql`
      SELECT COUNT(*) as count
      FROM appointments ap
      WHERE ap.appointment_date = ${today}
    `;

    console.log(`Appointments for today: ${todayResult[0].count}`);
  } catch (error) {
    console.error('Error testing appointments API:', error.message);
    console.error('Stack:', error.stack);
  }
}

testAppointmentsAPI();

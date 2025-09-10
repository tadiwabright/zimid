const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testAllAppointments() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔍 Testing "All Dates" filter functionality...\n');

    // Test fetching all appointments (similar to API call with all=true)
    const allResult = await sql`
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
      ORDER BY ap.appointment_date DESC, ap.appointment_time ASC
      LIMIT 50
    `;

    console.log(
      `✅ Found ${allResult.length} total appointments across all dates`
    );

    // Group by date to show the distribution
    const appointmentsByDate = {};
    allResult.forEach((apt) => {
      const dateKey = new Date(apt.date).toISOString().split('T')[0];
      if (!appointmentsByDate[dateKey]) {
        appointmentsByDate[dateKey] = [];
      }
      appointmentsByDate[dateKey].push(apt);
    });

    console.log('\n📅 Appointments by date:');
    Object.keys(appointmentsByDate)
      .sort()
      .forEach((date) => {
        const count = appointmentsByDate[date].length;
        console.log(`  ${date}: ${count} appointments`);

        // Show first few appointments for that date
        appointmentsByDate[date].slice(0, 3).forEach((apt, idx) => {
          console.log(
            `    ${idx + 1}. ${apt.fullName} at ${apt.time} (${apt.type})`
          );
        });
        if (appointmentsByDate[date].length > 3) {
          console.log(
            `    ... and ${appointmentsByDate[date].length - 3} more`
          );
        }
      });

    // Test today-only query
    const today = new Date().toISOString().split('T')[0];
    const todayResult = await sql`
      SELECT COUNT(*) as count
      FROM appointments 
      WHERE appointment_date = ${today}
    `;

    console.log(`\n📊 Comparison:`);
    console.log(
      `- Today only (${today}): ${todayResult[0].count} appointments`
    );
    console.log(`- All dates: ${allResult.length} appointments`);
    console.log(
      `- Unique dates: ${Object.keys(appointmentsByDate).length} different dates`
    );

    if (allResult.length > todayResult[0].count) {
      console.log(
        '\n✅ "All Dates" filter will show more appointments than "Today" filter'
      );
    } else {
      console.log(
        '\n⚠️  All appointments are today - may need more test data for other dates'
      );
    }
  } catch (error) {
    console.error('❌ Error testing all appointments:', error);
  }
}

testAllAppointments();

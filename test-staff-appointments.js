const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testStaffAppointmentsAPI() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔍 Testing staff appointments API data...\n');

    // Test today's appointments
    const today = new Date().toISOString().split('T')[0];
    console.log(`Testing for date: ${today}`);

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
      WHERE ap.appointment_date = ${today}
      ORDER BY ap.appointment_time ASC, ap.id ASC
      LIMIT 10
    `;

    console.log(`✅ Found ${result.length} appointments for today`);

    if (result.length > 0) {
      console.log('\n📋 Sample appointment data:');
      const sample = result[0];
      console.log('Raw data structure:');
      console.log(JSON.stringify(sample, null, 2));

      console.log('\n🔍 Key field checks:');
      console.log('- time field:', sample.time, typeof sample.time);
      console.log('- fullName field:', sample.fullName, typeof sample.fullName);
      console.log('- type field:', sample.type, typeof sample.type);
      console.log('- status field:', sample.status, typeof sample.status);
    }

    // Test with a known date that has appointments (2025-09-09)
    console.log('\n🔍 Testing with known appointment date (2025-09-09)...');
    const knownResult = await sql`
      SELECT 
        ap.id,
        COALESCE(ap.appointment_time::text, '00:00') as "time",
        ap.type,
        ap.status,
        COALESCE(
          CASE 
            WHEN u.first_name IS NOT NULL AND u.last_name IS NOT NULL 
            THEN CONCAT(u.first_name, ' ', u.last_name)
            ELSE 'Unknown User'
          END
        ) as "fullName"
      FROM appointments ap
      LEFT JOIN users u ON ap.user_id = u.id
      WHERE ap.appointment_date = '2025-09-09'
      ORDER BY ap.appointment_time ASC
      LIMIT 5
    `;

    console.log(`Found ${knownResult.length} appointments for 2025-09-09`);
    knownResult.forEach((apt, idx) => {
      console.log(
        `${idx + 1}. ${apt.fullName} - Time: "${apt.time}" Type: ${apt.type} Status: ${apt.status}`
      );
    });

    // Test time formatting function
    console.log('\n⏰ Testing time formatting...');
    const testTimes = ['09:00:00', '14:30:00', '00:00:00', null, undefined, ''];

    function formatTime(timeString) {
      if (!timeString) {
        return 'No time set';
      }

      try {
        const [hours, minutes] = timeString.split(':');
        const hourNum = parseInt(hours, 10);
        const period = hourNum >= 12 ? 'PM' : 'AM';
        const displayHour =
          hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
        return `${displayHour}:${(minutes || '00').padStart(2, '0')} ${period}`;
      } catch (error) {
        console.error('Error formatting time:', error, 'Input:', timeString);
        return 'Invalid time';
      }
    }

    testTimes.forEach((time) => {
      console.log(`  "${time}" -> "${formatTime(time)}"`);
    });
  } catch (error) {
    console.error('❌ Error testing staff appointments API:', error);
  }
}

testStaffAppointmentsAPI();

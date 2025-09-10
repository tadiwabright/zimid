const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testApplicationDisplay() {
  try {
    console.log('=== TESTING APPLICATION DISPLAY WITH NULL VALUES ===');
    const testUserId = '938e9543-4ce0-4ee9-a966-8d362b19811b';

    const applicationsResult = await sql`
      SELECT 
        a.id,
        a.application_type,
        a.type,
        a.status,
        a.submitted_at,
        a.updated_at,
        ap.appointment_date,
        ap.appointment_time
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      WHERE a.user_id = ${testUserId}
      ORDER BY a.submitted_at DESC
      LIMIT 3
    `;

    console.log('Applications for display testing:');
    applicationsResult.forEach((app, index) => {
      console.log(`\n${index + 1}. Application ID: ${app.id}`);
      console.log(`   application_type: ${app.application_type}`);
      console.log(`   type: ${app.type}`);
      console.log(`   status: ${app.status}`);

      // Test the fallback logic
      const displayType =
        app.application_type?.replace('_', ' ') ||
        app.type?.replace('_', ' ') ||
        'eID';
      console.log(`   Display Type: "${displayType} Application"`);
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testApplicationDisplay();

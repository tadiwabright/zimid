const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testApplicationsAPI() {
  try {
    console.log('=== TESTING /api/user/applications ENDPOINT LOGIC ===');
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
        ap.appointment_time,
        CASE
          WHEN a.status = 'submitted' THEN 20
          WHEN a.status = 'under-review' THEN 40
          WHEN a.status = 'approved' THEN 60
          WHEN a.status = 'biometric-pending' THEN 80
          WHEN a.status = 'completed' THEN 100
          ELSE 0
        END as progress,
        CASE
          WHEN a.status = 'submitted' THEN 'Document verification'
          WHEN a.status = 'under-review' THEN 'Application review'
          WHEN a.status = 'approved' THEN 'Biometric appointment'
          WHEN a.status = 'biometric-pending' THEN 'ID card production'
          ELSE null
        END as next_step
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      WHERE a.user_id = ${testUserId}
      ORDER BY a.submitted_at DESC
    `;

    console.log('Applications API query result:');
    console.log('Number of applications:', applicationsResult.length);

    applicationsResult.forEach((app, index) => {
      console.log(`\n${index + 1}. Application:`, {
        id: app.id,
        application_type: app.application_type,
        type: app.type,
        status: app.status,
        progress: app.progress,
        next_step: app.next_step,
        appointment_date: app.appointment_date,
        appointment_time: app.appointment_time,
      });
    });

    const responseFormat = {
      success: true,
      applications: applicationsResult,
    };

    console.log('\nAPI Response would be:');
    console.log('success:', responseFormat.success);
    console.log('applications.length:', responseFormat.applications.length);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testApplicationsAPI();

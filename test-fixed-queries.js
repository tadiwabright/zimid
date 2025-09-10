const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testQueries() {
  try {
    console.log('=== TESTING APPLICATION STATUS QUERY ===');
    // Test the new application query structure
    const testUserId = '938e9543-4ce0-4ee9-a966-8d362b19811b'; // From previous query

    const applicationsResult = await sql`
      SELECT 
        a.id,
        a.application_type,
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
    console.log('Applications query result:', applicationsResult);

    console.log('\n=== TESTING QR SESSIONS QUERY ===');

    const qrSessions = await sql`
      SELECT 
        qcs.id,
        qcs.qr_data,
        qcs.purpose,
        qcs.generated_by,
        qcs.created_at,
        qcs.expires_at,
        qcs.used,
        qcs.used_at,
        u.first_name as staff_first_name,
        u.last_name as staff_last_name
      FROM qr_code_sessions qcs
      LEFT JOIN users u ON qcs.generated_by::uuid = u.id
      WHERE qcs.user_id = ${testUserId}::uuid
      ORDER BY qcs.created_at DESC
      LIMIT 3
    `;
    console.log('QR sessions query result:', qrSessions);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testQueries();

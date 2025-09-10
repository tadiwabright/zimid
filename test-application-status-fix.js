const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testApplicationStatusQuery() {
  try {
    console.log('=== TESTING FIXED APPLICATION STATUS QUERY ===');
    const testUserId = '938e9543-4ce0-4ee9-a966-8d362b19811b';
    const testApplicationId = 'a1b74968-bdf9-4809-bf0e-880c6d2de088';

    const applicationResult = await sql`
      SELECT 
        a.id,
        a.application_type,
        a.status,
        a.submitted_at,
        a.updated_at,
        a.type,
        a.personal_info,
        a.documents,
        a.selected_office,
        a.estimated_completion,
        a.digital_id_generated,
        a.reference_number,
        a.payment_status,
        a.payment_reference,
        a.payment_amount,
        a.ocr_processed,
        a.ocr_processed_at,
        a.ocr_confidence_score,
        ap.appointment_date,
        ap.appointment_time,
        ap.status as appointment_status,
        u.first_name as staff_first_name,
        u.last_name as staff_last_name
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      LEFT JOIN users u ON ap.user_id = u.id
      WHERE a.id = ${testApplicationId} AND a.user_id = ${testUserId}
    `;

    console.log('Fixed application query result:', applicationResult[0]);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testApplicationStatusQuery();

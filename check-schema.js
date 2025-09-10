const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('=== CHECKING APPLICATIONS TABLE ===');
    const applicationsCols = await sql`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'applications'
      ORDER BY ordinal_position
    `;
    console.log('Applications columns:', applicationsCols);

    console.log('\n=== CHECKING APPOINTMENTS TABLE ===');
    const appointmentsCols = await sql`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'appointments'
      ORDER BY ordinal_position
    `;
    console.log('Appointments columns:', appointmentsCols);

    console.log('\n=== CHECKING QR_CODE_SESSIONS TABLE ===');
    const qrCols = await sql`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_sessions'
      ORDER BY ordinal_position
    `;
    console.log('QR code sessions columns:', qrCols);

    // Check user_id data type in qr_code_sessions
    console.log('\n=== CHECKING USER_ID TYPES ===');
    const userIdTypes = await sql`
      SELECT 
        'users' as table_name, 
        'id' as column_name,
        data_type
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'id'
      UNION ALL
      SELECT 
        'qr_code_sessions' as table_name,
        'user_id' as column_name,
        data_type
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_sessions' AND column_name = 'user_id'
    `;
    console.log('User ID types:', userIdTypes);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkSchema();

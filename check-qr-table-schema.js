const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkQRTableSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔍 Checking qr_code_sessions table schema...\n');

    // Check if table exists
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'qr_code_sessions'
      ) as exists
    `;

    if (tableExists[0].exists) {
      console.log('✅ qr_code_sessions table exists');

      // Show table schema
      const schema = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'qr_code_sessions' 
        ORDER BY ordinal_position
      `;

      console.log('📋 Current table schema:');
      schema.forEach((col) => {
        console.log(
          `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
        );
      });

      console.log('\n🔧 Expected columns for QR generation:');
      console.log(
        '   - id, user_id, qr_data, purpose, generated_by, expires_at, used'
      );
    } else {
      console.log('❌ qr_code_sessions table does not exist');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

checkQRTableSchema();

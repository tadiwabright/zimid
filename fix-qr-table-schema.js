const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function fixQRTableSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔧 Fixing qr_code_sessions table schema...\n');

    // Add missing columns
    console.log('📝 Adding missing columns...');

    // Add qr_data column
    try {
      await sql`ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS qr_data JSONB`;
      console.log('✅ Added qr_data column');
    } catch (error) {
      console.log('⚠️  qr_data column may already exist:', error.message);
    }

    // Add purpose column
    try {
      await sql`ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS purpose VARCHAR(100) DEFAULT 'verification'`;
      console.log('✅ Added purpose column');
    } catch (error) {
      console.log('⚠️  purpose column may already exist:', error.message);
    }

    // Add generated_by column
    try {
      await sql`ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS generated_by VARCHAR(255)`;
      console.log('✅ Added generated_by column');
    } catch (error) {
      console.log('⚠️  generated_by column may already exist:', error.message);
    }

    // Add used column (alias for is_used)
    try {
      await sql`ALTER TABLE qr_code_sessions ADD COLUMN IF NOT EXISTS used BOOLEAN DEFAULT FALSE`;
      console.log('✅ Added used column');
    } catch (error) {
      console.log('⚠️  used column may already exist:', error.message);
    }

    console.log('\n🔍 Checking updated schema...');

    // Show updated table schema
    const schema = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_sessions' 
      ORDER BY ordinal_position
    `;

    console.log('📋 Updated table schema:');
    schema.forEach((col) => {
      console.log(
        `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable}) ${col.column_default ? `default: ${col.column_default}` : ''}`
      );
    });

    console.log('\n✅ Schema update completed!');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

fixQRTableSchema();

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkTablesAndFix() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔍 Checking users table structure...\n');

    // Check users table schema
    const usersSchema = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `;

    console.log('📋 Users table schema:');
    usersSchema.forEach((col) => {
      console.log(
        `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
      );
    });

    // Check if qr_code_logs exists and drop it to recreate properly
    console.log('\n🔧 Recreating qr_code_logs table with correct schema...');

    await sql`DROP TABLE IF EXISTS qr_code_logs CASCADE`;
    console.log('✅ Dropped existing qr_code_logs table');

    // Recreate with correct schema
    await sql`
      CREATE TABLE qr_code_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        action VARCHAR(50) NOT NULL,
        details JSONB,
        performed_by VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('✅ Created qr_code_logs table with correct schema');

    // Create indexes
    await sql`CREATE INDEX idx_qr_code_logs_user_id ON qr_code_logs(user_id)`;
    await sql`CREATE INDEX idx_qr_code_logs_created_at ON qr_code_logs(created_at)`;

    console.log('✅ Added indexes');

    // Verify the new schema
    const newSchema = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_logs' 
      ORDER BY ordinal_position
    `;

    console.log('\n📋 New qr_code_logs schema:');
    newSchema.forEach((col) => {
      console.log(
        `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
      );
    });
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkTablesAndFix();

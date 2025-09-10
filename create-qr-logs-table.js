const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function createQRLogsTable() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔧 Creating qr_code_logs table...\n');

    // Create qr_code_logs table
    await sql`
      CREATE TABLE IF NOT EXISTS qr_code_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255) NOT NULL,
        action VARCHAR(50) NOT NULL,
        details JSONB,
        performed_by VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('✅ qr_code_logs table created successfully');

    // Create indexes for better performance
    await sql`CREATE INDEX IF NOT EXISTS idx_qr_code_logs_user_id ON qr_code_logs(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_qr_code_logs_created_at ON qr_code_logs(created_at)`;

    console.log('✅ Indexes created');

    // Verify table structure
    const schema = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_logs' 
      ORDER BY ordinal_position
    `;

    console.log('📋 qr_code_logs table schema:');
    schema.forEach((col) => {
      console.log(
        `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
      );
    });

    console.log('\n✅ QR code logs table setup completed!');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createQRLogsTable();

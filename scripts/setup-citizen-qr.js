require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
});

async function createTable() {
  try {
    console.log('Creating citizen_qr_codes table...');
    
    // Check existing tables first
    console.log('Checking existing tables...');
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    console.log('Existing tables:', tables.rows.map(r => r.table_name));
    
    // Check users table structure
    const usersColumns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    console.log('Users table structure:', usersColumns.rows);
    
    // Create the table with correct UUID reference
    
    // Create the table with correct UUID reference
    await pool.query(`
      CREATE TABLE IF NOT EXISTS citizen_qr_codes (
          id VARCHAR(255) PRIMARY KEY,
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          purpose VARCHAR(255) NOT NULL,
          qr_data TEXT NOT NULL,
          qr_code_url TEXT NOT NULL,
          expires_at TIMESTAMP NOT NULL,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT NOW(),
          used_at TIMESTAMP NULL,
          used_by_staff_id UUID NULL REFERENCES users(id),
          verified_count INTEGER DEFAULT 0
      )
    `);
    
    // Create indexes
    await pool.query('CREATE INDEX IF NOT EXISTS idx_citizen_qr_codes_user_id ON citizen_qr_codes(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_citizen_qr_codes_created_at ON citizen_qr_codes(created_at)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_citizen_qr_codes_expires_at ON citizen_qr_codes(expires_at)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_citizen_qr_codes_is_active ON citizen_qr_codes(is_active)');
    
    console.log('✅ citizen_qr_codes table created successfully');
    
    // Check table structure
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'citizen_qr_codes'
      ORDER BY ordinal_position
    `);
    
    console.log('✅ Table structure:');
    console.table(result.rows);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

createTable();

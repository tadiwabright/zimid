const { neon } = require('@neondatabase/serverless');

// Database connection
const sql = neon(
  process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_Wzm8QGTnZRo5@ep-polished-flower-a7easa9n-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
);

async function createOTPTable() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS otp_codes (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        used BOOLEAN DEFAULT FALSE,
        UNIQUE(user_id)
      )
    `;

    console.log('✅ OTP codes table created successfully!');
  } catch (error) {
    console.error('❌ Error creating OTP table:', error);
  }
}

createOTPTable();

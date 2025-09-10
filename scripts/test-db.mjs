import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

async function testDb() {
  try {
    console.log('🔍 Testing database connection...');

    const databaseUrl = process.env.DATABASE_URL;
    console.log('Database URL exists:', !!databaseUrl);

    const sql = neon(databaseUrl);

    const result = await sql`SELECT 1 as test`;
    console.log('✅ Database connection successful:', result);

    // Try to list existing tables
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    console.log('📊 Existing tables:', tables);
  } catch (error) {
    console.error('❌ Database test failed:', error);
  }
}

testDb();

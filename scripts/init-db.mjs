import { neon } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
  try {
    console.log('🔧 Initializing database...');

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is required');
    }

    const sql = neon(databaseUrl);

    // Read and execute the initialization script
    const initScript = fs.readFileSync(
      path.join(__dirname, 'init-database.sql'),
      'utf8'
    );

    console.log('📊 Running database initialization script...');

    // Split the script into individual statements and execute them
    const statements = initScript
      .split(';')
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      if (statement.trim()) {
        await sql.query(statement);
      }
    }

    console.log('✅ Database initialized successfully!');

    // Test database connection
    console.log('🔍 Testing database connection...');
    const testResult = await sql`SELECT COUNT(*) as count FROM users`;
    console.log(`📈 Users table exists with ${testResult[0].count} records`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initializeDatabase();

initializeDatabase();

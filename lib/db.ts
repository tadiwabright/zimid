// db.ts
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

// Validate environment variable
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? {
          rejectUnauthorized: true,
        }
      : false,
  max: 5,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

// Enhanced error logging
pool.on('error', (err: Error) => {
  console.error('Database pool error:', {
    message: err.message,
    code: (err as any).code,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

export const query = async <T extends QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> => {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    const result = await client.query<T>(text, params);
    return result;
  } catch (error: any) {
    // Format error for better logging
    const dbError = {
      message: error.message,
      code: error.code,
      query: text,
      params: params || [],
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    };

    console.error('Database query failed:', JSON.stringify(dbError, null, 2));

    if (error.message.includes('does not exist')) {
      const columnMatch = error.message.match(/column "(.*?)" does not exist/);
      if (columnMatch) {
        throw new Error(
          `Database schema error: The column '${columnMatch[1]}' is missing. Please add it to your table.`
        );
      }
    }

    throw error;
  } finally {
    if (client) client.release();
  }
};

// Verify and fix staff table schema
export const setupStaffTable = async () => {
  try {
    // Check if table exists
    const { rows } = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'staff'
      )
    `);

    if (!rows[0].exists) {
      throw new Error('Staff table does not exist');
    }

    // Add missing 'active' column if needed
    try {
      await query('SELECT active FROM staff LIMIT 1');
    } catch (error: any) {
      if (error.message.includes('active')) {
        console.log('Adding missing "active" column to staff table...');
        await query(`
          ALTER TABLE staff 
          ADD COLUMN active BOOLEAN DEFAULT FALSE
        `);
      }
    }

    console.log('Staff table is properly configured');
  } catch (error) {
    console.error('Failed to setup staff table:', error);
    throw error;
  }
};

// Export db object for compatibility
export const db = {
  query,
};

// Clean shutdown
process.on('exit', async () => {
  await pool.end();
});

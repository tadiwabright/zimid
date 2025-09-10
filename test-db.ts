// Quick database connection test
import { sql } from '@/lib/database';

export default async function testDb() {
  try {
    console.log('Testing database connection...');
    const result = await sql`SELECT 1 as test`;
    console.log('Database connection successful:', result);
    return result;
  } catch (error) {
    console.error('Database connection failed:', error);
    throw error;
  }
}

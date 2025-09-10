const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkApplicationsSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    // Check if applications table exists and get its columns
    const columns = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'applications'
      ORDER BY ordinal_position
    `;

    console.log('applications table columns:');
    columns.forEach((col) => {
      console.log(
        `- ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'}) default: ${col.column_default || 'none'}`
      );
    });

    // Check if there's any data
    const count = await sql`SELECT COUNT(*) as total FROM applications`;
    console.log(`\nTotal records: ${count[0].total}`);

    // Get a sample if data exists
    if (parseInt(count[0].total) > 0) {
      const sample =
        await sql`SELECT id, status, submitted_at, updated_at FROM applications LIMIT 3`;
      console.log('\nSample applications data:');
      console.log(sample);
    }

    // Test the fixed query
    console.log('\nTesting fixed query...');
    const testResult = await sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM applications 
      WHERE submitted_at >= NOW() - INTERVAL '1 month'
    `;
    console.log('Test query result:', testResult);
  } catch (error) {
    console.error('Error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      hint: error.hint,
      position: error.position,
    });
  }
}

checkApplicationsSchema();

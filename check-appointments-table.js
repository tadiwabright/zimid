const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function checkTable() {
  try {
    console.log('Checking appointments table structure...');

    const result = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'appointments' 
      ORDER BY ordinal_position;
    `;

    console.log('Appointments table structure:');
    console.table(result);

    // Also check if the table exists and has data
    const countResult = await sql`SELECT COUNT(*) as count FROM appointments`;
    console.log('Total appointments:', countResult[0].count);

    // Check a sample record to see the actual data structure
    const sampleResult = await sql`SELECT * FROM appointments LIMIT 1`;
    console.log('Sample appointment record:');
    console.log(sampleResult[0]);
  } catch (error) {
    console.error('Error checking appointments table:', error);
  }
  process.exit(0);
}

checkTable();

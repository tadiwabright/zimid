const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkAppointmentsSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Checking appointments table schema...');

    const result = await sql`
      SELECT column_name, data_type, is_nullable, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'appointments' 
      ORDER BY ordinal_position
    `;

    console.log('Appointments table columns:');
    result.forEach((col) => {
      console.log(
        `- ${col.column_name}: ${col.data_type} ${col.is_nullable === 'YES' ? '(nullable)' : '(not null)'}`
      );
    });

    // Also check if table exists and show sample data if any
    try {
      const count = await sql`SELECT COUNT(*) as count FROM appointments`;
      console.log(`\nTable has ${count[0].count} records`);

      if (count[0].count > 0) {
        const sample = await sql`SELECT * FROM appointments LIMIT 3`;
        console.log('\nSample data:');
        console.log(sample);
      }
    } catch (err) {
      console.log('Error querying table:', err.message);
    }
  } catch (error) {
    console.error('Error checking schema:', error.message);
  }
}

checkAppointmentsSchema();

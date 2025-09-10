const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkOfficesSchema() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Checking offices table schema...');

    const result = await sql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'offices' 
      ORDER BY ordinal_position
    `;

    console.log('Offices table columns:');
    result.forEach((col) => {
      console.log(`- ${col.column_name}: ${col.data_type}`);
    });

    const count = await sql`SELECT COUNT(*) as count FROM offices`;
    console.log(`\nTable has ${count[0].count} records`);

    if (count[0].count > 0) {
      const sample = await sql`SELECT * FROM offices LIMIT 3`;
      console.log('\nSample data:');
      sample.forEach((office) => {
        console.log(`- ${office.id}: ${office.name}`);
      });
    }
  } catch (error) {
    console.error('Error checking schema:', error.message);
  }
}

checkOfficesSchema();

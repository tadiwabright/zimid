const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function checkMissingColumns() {
  try {
    console.log('Testing if missing columns exist...');

    const columnsToCheck = [
      'notes',
      'staff_notes',
      'assigned_staff_id',
      'documents_required',
      'documents_submitted',
    ];

    for (const column of columnsToCheck) {
      try {
        await sql`SELECT ${sql.unsafe(column)} FROM applications LIMIT 1`;
        console.log(`✓ ${column} column EXISTS`);
      } catch (e) {
        console.log(`✗ ${column} column MISSING`);
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkMissingColumns();

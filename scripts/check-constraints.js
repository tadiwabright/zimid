const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkConstraints() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Checking appointment type constraints...');

    const result = await sql`
      SELECT conname, consrc 
      FROM pg_constraint 
      WHERE conrelid = (SELECT oid FROM pg_class WHERE relname = 'appointments')
      AND contype = 'c'
    `;

    console.log('Check constraints on appointments table:');
    result.forEach((constraint) => {
      console.log(`- ${constraint.conname}: ${constraint.consrc}`);
    });

    // Also check if there are any ENUM types
    const enums = await sql`
      SELECT t.typname, e.enumlabel 
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid 
      WHERE t.typname LIKE '%appointment%' OR t.typname LIKE '%type%'
    `;

    if (enums.length > 0) {
      console.log('\nENUM types:');
      enums.forEach((en) => {
        console.log(`- ${en.typname}: ${en.enumlabel}`);
      });
    }
  } catch (error) {
    console.error('Error checking constraints:', error.message);
  }
}

checkConstraints();

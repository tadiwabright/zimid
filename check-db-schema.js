const { sql } = require('./lib/database.ts');

async function checkSchema() {
  try {
    console.log('Checking appointments table schema...');
    const appointmentsSchema = await sql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'appointments'
      ORDER BY ordinal_position
    `;
    console.log('Appointments columns:', appointmentsSchema);

    console.log('\nChecking if application_timeline table exists...');
    const timelineExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'application_timeline'
      )
    `;
    console.log('Timeline table exists:', timelineExists[0].exists);

    if (!timelineExists[0].exists) {
      console.log('\nChecking all existing tables...');
      const allTables = await sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name
      `;
      console.log(
        'All tables:',
        allTables.map((t) => t.table_name)
      );
    }
  } catch (error) {
    console.error('Schema check error:', error);
  }
  process.exit(0);
}

checkSchema();

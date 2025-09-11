import { sql } from './lib/database.ts';

async function fixDatabaseSchema() {
  try {
    console.log('Starting database schema fixes...');

    // 1. Add notes column to appointments table if it doesn't exist
    console.log('Adding notes column to appointments table...');
    try {
      await sql`
        ALTER TABLE appointments 
        ADD COLUMN IF NOT EXISTS notes TEXT
      `;
      console.log('✓ Notes column added to appointments table');
    } catch (error) {
      console.log('Notes column might already exist or error:', error.message);
    }

    // 2. Create application_timeline table if it doesn't exist
    console.log('Creating application_timeline table...');
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS application_timeline (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
          action VARCHAR(255) NOT NULL,
          details TEXT,
          performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          performed_by VARCHAR(255) DEFAULT 'System',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      console.log('✓ Application timeline table created');
    } catch (error) {
      console.log('Timeline table creation error:', error.message);
    }

    // 3. Create index for better performance
    try {
      await sql`
        CREATE INDEX IF NOT EXISTS idx_application_timeline_application_id 
        ON application_timeline(application_id)
      `;
      console.log('✓ Timeline index created');
    } catch (error) {
      console.log('Index creation might have failed:', error.message);
    }

    // 4. Check current schema
    console.log('\nChecking current appointments table schema...');
    const appointmentsSchema = await sql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'appointments'
      ORDER BY ordinal_position
    `;
    console.log('Appointments columns:');
    appointmentsSchema.forEach((col) => {
      console.log(`  - ${col.column_name}: ${col.data_type}`);
    });

    console.log('\nChecking if application_timeline table exists...');
    const timelineExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'application_timeline'
      )
    `;
    console.log('Timeline table exists:', timelineExists[0].exists);

    console.log('\n✅ Database schema fixes completed!');
  } catch (error) {
    console.error('❌ Database schema fix error:', error);
  }
}

fixDatabaseSchema();

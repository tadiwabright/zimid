const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkAppointmentsTable() {
  try {
    console.log('Connecting to database...');
    const sql = neon(process.env.DATABASE_URL);

    // Check if appointments table exists
    const result =
      await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'appointments'`;
    console.log('Appointments table exists:', result.length > 0);

    if (result.length === 0) {
      console.log('Creating appointments table...');
      await sql`CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        application_id INTEGER,
        type VARCHAR(50) DEFAULT 'general',
        date DATE NOT NULL,
        time_slot TIME DEFAULT '00:00:00',
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`;
      console.log('Appointments table created successfully');

      // Add some sample data
      console.log('Adding sample appointments...');
      await sql`INSERT INTO appointments (user_id, application_id, type, date, time_slot, status) VALUES 
        (1, 1, 'id_application', '2025-09-15', '09:00:00', 'confirmed'),
        (2, 2, 'passport_application', '2025-09-16', '10:30:00', 'pending'),
        (1, 3, 'general', '2025-09-17', '14:00:00', 'cancelled')`;
      console.log('Sample appointments added');
    } else {
      const count = await sql`SELECT COUNT(*) as count FROM appointments`;
      console.log('Appointments count:', count[0].count);

      // Show table structure
      const columns =
        await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'appointments' ORDER BY ordinal_position`;
      console.log('Table columns:');
      columns.forEach((col) =>
        console.log(`  ${col.column_name}: ${col.data_type}`)
      );
    }
  } catch (error) {
    console.error('Database error:', error);
  }
}

checkAppointmentsTable();

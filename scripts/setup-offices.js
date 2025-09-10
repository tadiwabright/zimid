const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function setupOffices() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('Setting up offices...');

    // Check if offices table exists
    const tableExists = await sql`
      SELECT table_name FROM information_schema.tables 
      WHERE table_name = 'offices' AND table_schema = 'public'
    `;

    if (tableExists.length === 0) {
      console.log('Creating offices table...');
      await sql`
        CREATE TABLE offices (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          address TEXT NOT NULL,
          phone VARCHAR(20),
          email VARCHAR(255),
          hours VARCHAR(255),
          services TEXT[],
          capacity INTEGER DEFAULT 100,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
    }

    // Clear existing offices
    await sql`DELETE FROM offices`;
    console.log('Cleared existing offices');

    // Add office locations with correct schema
    await sql`INSERT INTO offices (id, name, address, phone, email, hours, services, is_active) VALUES
      ('harare-central', 'Harare Central Registry', 'Corner First Street and Nelson Mandela Avenue, Harare CBD', '+263 4 794 581', 'harare.central@zimeid.gov.zw', '08:00 - 16:30 (Monday to Friday)', '["biometric", "collection", "verification"]'::jsonb, true),
      ('bulawayo-main', 'Bulawayo Main Office', '23 Fife Street, Bulawayo City Center', '+263 9 613 45', 'bulawayo.main@zimeid.gov.zw', '08:00 - 16:30 (Monday to Friday)', '["biometric", "collection", "verification"]'::jsonb, true),
      ('mutare-office', 'Mutare Registry Office', '45 Third Street, Mutare', '+263 20 640 23', 'mutare@zimeid.gov.zw', '08:00 - 16:30 (Monday to Friday)', '["biometric", "collection"]'::jsonb, true),
      ('gweru-branch', 'Gweru Branch Office', '12 Robert Mugabe Way, Gweru', '+263 54 221 89', 'gweru@zimeid.gov.zw', '08:00 - 16:30 (Monday to Friday)', '["biometric", "collection"]'::jsonb, true),
      ('main-office', 'Main Registry Office', 'Government Complex, Harare', '+263 4 123 4567', 'info@zimeid.gov.zw', '08:00 - 16:30 (Monday to Friday)', '["biometric", "collection", "verification"]'::jsonb, true)`;

    console.log('Offices added successfully');

    const count = await sql`SELECT COUNT(*) as count FROM offices`;
    console.log(`Total offices in database: ${count[0].count}`);

    // Show the offices
    const offices = await sql`SELECT * FROM offices ORDER BY name`;
    console.log('Available offices:');
    offices.forEach((office) => {
      console.log(`- ${office.name} (${office.id})`);
      console.log(`  Address: ${office.address}`);
      console.log(`  Phone: ${office.phone}`);
    });
  } catch (error) {
    console.error('Error setting up offices:', error.message);
  }
}

setupOffices();

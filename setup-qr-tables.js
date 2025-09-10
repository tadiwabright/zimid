const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

async function createQRTables() {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const script = fs.readFileSync('./scripts/create-qr-tables.sql', 'utf8');

    console.log('Creating QR code tables...');

    // Split the script into individual statements and execute them
    const statements = script
      .split(';')
      .filter((stmt) => stmt.trim().length > 0)
      .map((stmt) => stmt.trim() + ';');

    for (const statement of statements) {
      if (statement.trim() === ';') continue;
      try {
        await sql([statement]);
        console.log('✓ Executed statement successfully');
      } catch (err) {
        if (err.message.includes('already exists')) {
          console.log('✓ Statement already executed (table/constraint exists)');
        } else {
          console.log('⚠ Statement warning:', err.message);
        }
      }
    }

    console.log('✅ QR code tables setup completed!');

    // Test the tables
    const result =
      await sql`SELECT table_name FROM information_schema.tables WHERE table_name IN ('qr_code_sessions', 'qr_code_logs')`;
    console.log(
      'Available QR tables:',
      result.map((r) => r.table_name)
    );

    // Check if we have any citizens with digital IDs for testing
    const citizensWithIds = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email,
             CASE WHEN d.id IS NOT NULL THEN true ELSE false END as has_digital_id
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id AND d.status = 'active'
      WHERE u.role = 'citizen'
      LIMIT 5
    `;

    console.log('Citizens available for QR generation:');
    citizensWithIds.forEach((citizen) => {
      console.log(
        `- ${citizen.first_name} ${citizen.last_name} (${citizen.email}) - Digital ID: ${citizen.has_digital_id ? '✅' : '❌'}`
      );
    });
  } catch (error) {
    console.error('❌ Error creating QR tables:', error.message);
    console.error(error.stack);
  }
}

createQRTables();

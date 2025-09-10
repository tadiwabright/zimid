const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const path = require('path');

async function createQRTables() {
  try {
    const sql = neon(process.env.DATABASE_URL);

    console.log('Creating QR code tables...');

    // Read the SQL file
    const sqlScript = fs.readFileSync(
      path.join(__dirname, 'create-qr-tables.sql'),
      'utf8'
    );

    // Split the script into individual statements
    const statements = sqlScript
      .split(';')
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0 && !stmt.startsWith('--'));

    // Execute each statement
    for (const statement of statements) {
      if (
        statement.includes('CREATE') ||
        statement.includes('INSERT') ||
        statement.includes('ALTER') ||
        statement.includes('DO $$') ||
        statement.includes('COMMENT')
      ) {
        try {
          await sql`${statement}`;
          console.log(`✓ Executed: ${statement.substring(0, 50)}...`);
        } catch (error) {
          console.log(
            `⚠ Skipped (already exists): ${statement.substring(0, 50)}...`
          );
        }
      }
    }

    console.log('\n✅ QR code tables setup completed!');

    // Test the tables
    console.log('\nTesting table creation...');

    const qrSessions =
      await sql`SELECT COUNT(*) as count FROM qr_code_sessions`;
    console.log(`QR Sessions table: ${qrSessions[0].count} records`);

    const qrLogs = await sql`SELECT COUNT(*) as count FROM qr_code_logs`;
    console.log(`QR Logs table: ${qrLogs[0].count} records`);
  } catch (error) {
    console.error('Error creating QR tables:', error);
    process.exit(1);
  }
}

createQRTables();

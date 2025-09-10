const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function debugQRGeneration() {
  try {
    const sql = neon(process.env.DATABASE_URL);

    console.log('🔍 Testing QR Generation API Dependencies...\n');

    // Test 1: Database connection
    console.log('1. Testing database connection...');
    await sql`SELECT 1 as test`;
    console.log('✅ Database connection: OK\n');

    // Test 2: Check if QRCode library is available
    console.log('2. Testing QRCode library...');
    const QRCode = require('qrcode');
    const testData = { test: 'data' };
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(testData), {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
    console.log('✅ QRCode library: OK');
    console.log(
      '   QR Code generated successfully (length:',
      qrCodeDataURL.length,
      'chars)\n'
    );

    // Test 3: Check citizens with digital IDs
    console.log('3. Testing citizens with digital IDs...');
    const citizens = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email, d.id as digital_id
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id AND d.status = 'active'
      WHERE u.role = 'citizen' AND d.id IS NOT NULL
      LIMIT 3
    `;
    console.log(`✅ Found ${citizens.length} citizens with digital IDs:`);
    citizens.forEach((c) => {
      console.log(`   - ${c.first_name} ${c.last_name} (${c.email})`);
    });
    console.log();

    // Test 4: Check QR code tables
    console.log('4. Testing QR code tables...');
    const qrSessions =
      await sql`SELECT COUNT(*) as count FROM qr_code_sessions`;
    const qrLogs = await sql`SELECT COUNT(*) as count FROM qr_code_logs`;
    console.log(`✅ QR code sessions table: ${qrSessions[0].count} records`);
    console.log(`✅ QR code logs table: ${qrLogs[0].count} records\n`);

    // Test 5: Check staff users
    console.log('5. Testing staff users...');
    const staffUsers = await sql`
      SELECT id, first_name, last_name, email, role 
      FROM users 
      WHERE role IN ('staff', 'admin')
      LIMIT 3
    `;
    console.log(`✅ Found ${staffUsers.length} staff users:`);
    staffUsers.forEach((s) => {
      console.log(
        `   - ${s.first_name} ${s.last_name} (${s.email}) - Role: ${s.role}`
      );
    });

    console.log(
      '\n🎉 All tests passed! The QR generation should work properly.'
    );
  } catch (error) {
    console.error('❌ Error during testing:', error);
    console.error('Stack trace:', error.stack);
  }
}

debugQRGeneration();

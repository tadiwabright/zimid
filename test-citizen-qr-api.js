const { neon } = require('@neondatabase/serverless');
require('dotenv/config');

const sql = neon(process.env.DATABASE_URL);

async function testCitizenQRAPI() {
  console.log('🔍 Testing citizen QR code API prerequisites...\n');

  try {
    // Check if we have any citizens with digital IDs
    const citizenResult = await sql`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role,
             d.id as digital_id_id, d.id_number, d.status
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id
      WHERE u.role = 'citizen'
      LIMIT 5
    `;

    console.log('👥 Citizens in database:');
    if (citizenResult.length === 0) {
      console.log('   ❌ No citizens found');
      return;
    }

    citizenResult.forEach((citizen, index) => {
      console.log(
        `   ${index + 1}. ${citizen.first_name} ${citizen.last_name} (${citizen.email})`
      );
      console.log(`      Role: ${citizen.role}`);
      console.log(
        `      Digital ID: ${citizen.digital_id_id ? '✅ Yes' : '❌ No'}`
      );
      if (citizen.digital_id_id) {
        console.log(`      ID Number: ${citizen.id_number}`);
        console.log(`      Status: ${citizen.status}`);
      }
      console.log('');
    });

    // Check qr_code_sessions table structure
    console.log('📋 QR Code Sessions table structure:');
    const tableInfo = await sql`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'qr_code_sessions'
      ORDER BY ordinal_position
    `;

    tableInfo.forEach((col) => {
      console.log(
        `   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`
      );
    });

    // Test QR data creation for a citizen with digital ID
    const citizenWithDigitalId = citizenResult.find((c) => c.digital_id_id);
    if (citizenWithDigitalId) {
      console.log('\n🧪 Test QR data creation:');
      const testQrData = {
        type: 'citizen_digital_id',
        userId: citizenWithDigitalId.id,
        digitalIdId: citizenWithDigitalId.digital_id_id,
        purpose: 'test',
        generatedBy: citizenWithDigitalId.id,
        timestamp: Date.now(),
        expiresAt: Date.now() + 15 * 60 * 1000,
        signature: `citizen-test-${Date.now()}`,
        idNumber: citizenWithDigitalId.id_number,
        fullName: `${citizenWithDigitalId.first_name} ${citizenWithDigitalId.last_name}`,
        email: citizenWithDigitalId.email,
      };

      console.log('   ✅ QR data structure looks good:');
      console.log('   ', JSON.stringify(testQrData, null, 2));
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testCitizenQRAPI();

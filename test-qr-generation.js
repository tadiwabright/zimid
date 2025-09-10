const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testQRGeneration() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🧪 Testing QR generation with sample data...\n');

    // First, let's get a real user ID from the database
    const users =
      await sql`SELECT id, email, role FROM users WHERE role = 'citizen' LIMIT 1`;

    if (users.length === 0) {
      console.log('❌ No citizen users found in database');
      return;
    }

    const citizenId = users[0].id;
    console.log('👤 Found citizen:', users[0].email, 'ID:', citizenId);

    // Get a staff user for generated_by
    const staff =
      await sql`SELECT id, email, role FROM users WHERE role = 'staff' LIMIT 1`;

    if (staff.length === 0) {
      console.log('❌ No staff users found in database');
      return;
    }

    const staffId = staff[0].id;
    console.log('👨‍💼 Found staff:', staff[0].email, 'ID:', staffId);

    // Check if citizen has digital ID
    const digitalIds =
      await sql`SELECT id FROM digital_ids WHERE user_id = ${citizenId} AND status = 'active'`;

    if (digitalIds.length === 0) {
      console.log('❌ No active digital ID found for citizen');
      console.log('Creating a sample digital ID...');

      // Create a sample digital ID
      const digitalIdResult = await sql`
        INSERT INTO digital_ids (user_id, status, created_at) 
        VALUES (${citizenId}, 'active', NOW()) 
        RETURNING id
      `;

      console.log('✅ Created digital ID:', digitalIdResult[0].id);
    }

    // Now test inserting a QR session (let database generate UUID)
    const purpose = 'testing';
    const expiryTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    console.log('\n📝 Attempting to insert QR session...');

    const qrData = {
      type: 'citizen_digital_id',
      userId: citizenId,
      purpose: purpose,
      timestamp: Date.now(),
      expiresAt: expiryTime.getTime(),
    };

    // We need the digital_id_id, so let's get it
    const digitalIdResult =
      await sql`SELECT id FROM digital_ids WHERE user_id = ${citizenId} AND status = 'active' LIMIT 1`;
    let digitalIdId = null;

    if (digitalIdResult.length > 0) {
      digitalIdId = digitalIdResult[0].id;
      console.log('✅ Found digital ID:', digitalIdId);
    } else {
      console.log('Creating digital ID for citizen...');
      const newDigitalId = await sql`
        INSERT INTO digital_ids (user_id, status, created_at) 
        VALUES (${citizenId}, 'active', NOW()) 
        RETURNING id
      `;
      digitalIdId = newDigitalId[0].id;
      console.log('✅ Created digital ID:', digitalIdId);
    }

    const qrResult = await sql`
      INSERT INTO qr_code_sessions (
        user_id, digital_id_id, qr_data, purpose, generated_by, expires_at, used
      ) VALUES (
        ${citizenId}, 
        ${digitalIdId},
        ${JSON.stringify(qrData)}, 
        ${purpose}, 
        ${staffId}, 
        ${expiryTime}, 
        false
      )
      RETURNING id
    `;

    const qrSessionId = qrResult[0].id;

    console.log('✅ QR session inserted successfully!');

    // Test inserting QR log (let database generate UUID)
    console.log('📝 Attempting to insert QR log...');

    await sql`
      INSERT INTO qr_code_logs (
        user_id, action, details, performed_by
      ) VALUES (
        ${citizenId}, 
        'qr_generated', 
        ${JSON.stringify({ purpose, generatedBy: staffId })}, 
        ${staffId}
      )
    `;

    console.log('✅ QR log inserted successfully!');

    console.log(
      '\n🎉 All database operations successful! The QR generation API should work now.'
    );
  } catch (error) {
    console.error('❌ Error during test:', error);
    console.error('Full error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
    });
  }
}

testQRGeneration();

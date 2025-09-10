const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function createTestQRCode() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔧 Creating a test QR code for scanner testing...\n');

    // Get a citizen user and staff user
    const citizens =
      await sql`SELECT id, first_name, last_name FROM users WHERE role = 'citizen' LIMIT 1`;
    const staff =
      await sql`SELECT id, first_name, last_name FROM users WHERE role = 'staff' LIMIT 1`;

    if (citizens.length === 0 || staff.length === 0) {
      console.log('❌ Need both citizen and staff users in database');
      return;
    }

    const citizen = citizens[0];
    const staffUser = staff[0];

    console.log(
      '👤 Citizen:',
      `${citizen.first_name} ${citizen.last_name}`,
      citizen.id
    );
    console.log(
      '👨‍💼 Staff:',
      `${staffUser.first_name} ${staffUser.last_name}`,
      staffUser.id
    );

    // Get or create digital ID for citizen
    let digitalIds =
      await sql`SELECT id FROM digital_ids WHERE user_id = ${citizen.id} AND status = 'active'`;

    let digitalId;
    if (digitalIds.length === 0) {
      console.log('Creating digital ID for citizen...');
      const newDigitalId = await sql`
        INSERT INTO digital_ids (user_id, id_number, status, issue_date, expiry_date, digital_signature) 
        VALUES (
          ${citizen.id}, 
          'ZW-' || LPAD((RANDOM() * 999999)::INT::TEXT, 6, '0'), 
          'active',
          NOW(),
          NOW() + INTERVAL '10 years',
          'SIG-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 16))
        ) 
        RETURNING id
      `;
      digitalId = newDigitalId[0].id;
      console.log('✅ Created digital ID:', digitalId);
    } else {
      digitalId = digitalIds[0].id;
      console.log('✅ Using existing digital ID:', digitalId);
    }

    // Generate QR data
    const qrData = {
      type: 'citizen_digital_id',
      userId: citizen.id,
      digitalIdId: digitalId,
      purpose: 'testing',
      generatedBy: staffUser.id,
      timestamp: Date.now(),
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      signature: `ZW-${crypto.randomUUID().slice(0, 8)}`,
    };

    // Store QR session
    const qrResult = await sql`
      INSERT INTO qr_code_sessions (
        user_id, digital_id_id, qr_data, purpose, generated_by, expires_at, used
      ) VALUES (
        ${citizen.id}, 
        ${digitalId},
        ${JSON.stringify(qrData)}, 
        'testing', 
        ${staffUser.id}, 
        ${new Date(qrData.expiresAt)}, 
        false
      )
      RETURNING id
    `;

    console.log('✅ Created QR session:', qrResult[0].id);

    // Display the QR data for testing
    console.log('\n📱 QR Code Data for Scanner Testing:');
    console.log('=====================================');
    console.log(JSON.stringify(qrData, null, 2));
    console.log('=====================================');

    console.log('\n🧪 To test the scanner:');
    console.log('1. Go to http://localhost:3000/staff/qr-scanner');
    console.log('2. Start the scanner');
    console.log(
      '3. Generate a QR code from the JSON data above using any QR generator'
    );
    console.log('4. Scan the QR code with the scanner');

    console.log('\n✅ Test QR code setup completed!');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createTestQRCode();

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function createDigitalIds() {
  try {
    const sql = neon(process.env.DATABASE_URL);

    console.log('Creating digital IDs for citizens...');

    // Get citizens without digital IDs
    const citizens = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id
      WHERE u.role = 'citizen' AND d.id IS NULL
      LIMIT 3
    `;

    console.log('Found', citizens.length, 'citizens without digital IDs');

    for (const citizen of citizens) {
      const digitalIdNumber =
        'ZW' + Math.random().toString(36).substr(2, 8).toUpperCase();

      await sql`
        INSERT INTO digital_ids (id, user_id, id_number, qr_code, status, issue_date, expiry_date, digital_signature)
        VALUES (
          gen_random_uuid(),
          ${citizen.id},
          ${digitalIdNumber},
          'placeholder-qr-code',
          'active',
          NOW()::date,
          (NOW() + INTERVAL '5 years')::date,
          'sample-signature'
        )
      `;

      console.log(
        `✅ Created digital ID ${digitalIdNumber} for ${citizen.first_name} ${citizen.last_name}`
      );
    }

    // Verify creation
    const result = await sql`
      SELECT u.first_name, u.last_name, u.email, d.id_number
      FROM users u
      JOIN digital_ids d ON u.id = d.user_id
      WHERE u.role = 'citizen' AND d.status = 'active'
      ORDER BY d.issue_date DESC
    `;

    console.log('\nCitizens with active digital IDs:');
    result.forEach((r) => {
      console.log(
        `- ${r.first_name} ${r.last_name} (${r.email}) - ID: ${r.id_number}`
      );
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

createDigitalIds();

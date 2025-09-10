const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function createTestCitizens() {
  try {
    const sql = neon(process.env.DATABASE_URL);

    console.log('Creating test citizens with digital IDs...');

    // Create test citizens
    const testCitizens = [
      {
        id: 'test-citizen-1',
        email: 'john.citizen@example.com',
        firstName: 'John',
        lastName: 'Citizen',
        phone: '+263777123456',
      },
      {
        id: 'test-citizen-2',
        email: 'mary.citizen@example.com',
        firstName: 'Mary',
        lastName: 'Citizen',
        phone: '+263777654321',
      },
      {
        id: 'test-citizen-3',
        email: 'test.citizen@example.com',
        firstName: 'Test',
        lastName: 'Citizen',
        phone: '+263777999888',
      },
    ];

    for (const citizen of testCitizens) {
      try {
        // Check if citizen already exists
        const existingUser = await sql`
          SELECT id FROM users WHERE id = ${citizen.id} OR email = ${citizen.email}
        `;

        if (existingUser.length === 0) {
          // Create user
          await sql`
            INSERT INTO users (id, email, first_name, last_name, phone, role, is_verified)
            VALUES (${citizen.id}, ${citizen.email}, ${citizen.firstName}, ${citizen.lastName}, ${citizen.phone}, 'citizen', true)
          `;
          console.log(
            `✓ Created citizen: ${citizen.firstName} ${citizen.lastName}`
          );
        } else {
          console.log(
            `✓ Citizen already exists: ${citizen.firstName} ${citizen.lastName}`
          );
        }

        // Check if digital ID exists
        const existingDigitalId = await sql`
          SELECT id FROM digital_ids WHERE user_id = ${citizen.id}
        `;

        if (existingDigitalId.length === 0) {
          // Create digital ID
          const digitalIdId = `digital-id-${citizen.id}`;
          const idNumber = `ZW${Math.random().toString().substr(2, 8)}`;

          await sql`
            INSERT INTO digital_ids (
              id, user_id, id_number, issue_date, expiry_date, status, digital_signature
            ) VALUES (
              ${digitalIdId},
              ${citizen.id},
              ${idNumber},
              CURRENT_DATE,
              CURRENT_DATE + INTERVAL '10 years',
              'active',
              ${'ZW-DIGITAL-' + Math.random().toString(36).substr(2, 9)}
            )
          `;
          console.log(
            `✓ Created digital ID for: ${citizen.firstName} ${citizen.lastName} (ID: ${idNumber})`
          );
        } else {
          console.log(
            `✓ Digital ID already exists for: ${citizen.firstName} ${citizen.lastName}`
          );
        }

        // Create a sample application
        const existingApp = await sql`
          SELECT id FROM applications WHERE user_id = ${citizen.id}
        `;

        if (existingApp.length === 0) {
          await sql`
            INSERT INTO applications (
              id, user_id, application_type, status, personal_info, submitted_at
            ) VALUES (
              ${'app-' + citizen.id},
              ${citizen.id},
              'national_id',
              'approved',
              ${JSON.stringify({
                firstName: citizen.firstName,
                lastName: citizen.lastName,
                dateOfBirth: '1990-01-01',
                placeOfBirth: 'Harare',
                nationality: 'Zimbabwean',
                gender: 'Other',
                currentAddress: '123 Test Street, Harare, Zimbabwe',
              })},
              CURRENT_TIMESTAMP
            )
          `;
          console.log(
            `✓ Created sample application for: ${citizen.firstName} ${citizen.lastName}`
          );
        }
      } catch (error) {
        console.log(
          `⚠ Error processing ${citizen.firstName} ${citizen.lastName}:`,
          error.message
        );
      }
    }

    console.log('\n✅ Test citizens creation completed!');

    // Verify the setup
    console.log('\n📊 Verification:');
    const citizenCount =
      await sql`SELECT COUNT(*) as count FROM users WHERE role = 'citizen'`;
    console.log(`Citizens: ${citizenCount[0].count}`);

    const digitalIdCount =
      await sql`SELECT COUNT(*) as count FROM digital_ids WHERE status = 'active'`;
    console.log(`Active Digital IDs: ${digitalIdCount[0].count}`);

    const appCount = await sql`SELECT COUNT(*) as count FROM applications`;
    console.log(`Applications: ${appCount[0].count}`);

    console.log('\n🎯 Ready for QR code testing!');
    console.log('You can now:');
    console.log('1. Go to /staff/dashboard');
    console.log('2. Generate QR codes for the test citizens');
    console.log('3. Test the scanning workflow');
  } catch (error) {
    console.error('Error creating test citizens:', error);
    process.exit(1);
  }
}

createTestCitizens();

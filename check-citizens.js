const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function checkCitizensWithDigitalIds() {
  try {
    console.log('🔍 Checking citizens with digital IDs...\n');

    const result = await sql`
      SELECT u.id, u.email, u.first_name, u.last_name, u.role,
             d.id as digital_id_id, d.id_number, d.status
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id
      WHERE u.role = 'citizen'
      LIMIT 5
    `;

    console.log(`Found ${result.length} citizens:`);

    let citizensWithDigitalIds = 0;
    result.forEach((user, index) => {
      console.log(`\n${index + 1}. ${user.first_name} ${user.last_name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Digital ID: ${user.digital_id_id ? '✅ Yes' : '❌ No'}`);
      if (user.digital_id_id) {
        console.log(`   ID Number: ${user.id_number}`);
        console.log(`   Status: ${user.status}`);
        citizensWithDigitalIds++;
      }
    });

    console.log(
      `\n📊 Summary: ${citizensWithDigitalIds}/${result.length} citizens have digital IDs`
    );

    if (citizensWithDigitalIds === 0) {
      console.log(
        '\n⚠️  No citizens have digital IDs yet. Citizens need to complete their application process first.'
      );
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkCitizensWithDigitalIds();

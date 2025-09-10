const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function checkApplicationsData() {
  const sql = neon(process.env.DATABASE_URL);

  try {
    console.log('🔍 Checking applications data and schema...\n');

    // 1. Check if applications table exists and its schema
    console.log('1. Checking applications table schema:');
    const schema = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'applications' 
      ORDER BY ordinal_position
    `;

    if (schema.length === 0) {
      console.log('❌ Applications table does not exist!');
      return;
    }

    console.log('Applications table columns:');
    schema.forEach((col) => {
      console.log(
        `- ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable}) default: ${col.column_default || 'none'}`
      );
    });

    // 2. Count total applications
    const totalCount = await sql`SELECT COUNT(*) as count FROM applications`;
    console.log(`\n2. Total applications in database: ${totalCount[0].count}`);

    if (totalCount[0].count === 0) {
      console.log('❌ No applications found in database');

      // Let's create some test applications
      console.log('\n3. Creating test applications...');

      const testApplications = [
        {
          id: crypto.randomUUID(),
          user_id: 'b2dbe908-a4ea-4bb6-9116-6639494dab54', // Talent Mundwa
          type: 'first-time',
          status: 'under-review',
          personal_info: JSON.stringify({
            firstName: 'Talent',
            lastName: 'Mundwa',
            email: 'chrismundwa5@gmail.com',
            phoneNumber: '+263771234567',
          }),
        },
        {
          id: crypto.randomUUID(),
          user_id: '938e9543-4ce0-4ee9-a966-8d362b19811b', // Bright Gurupira
          type: 'renewal',
          status: 'approved',
          personal_info: JSON.stringify({
            firstName: 'Bright Tadiwanashe',
            lastName: 'Gurupira',
            email: 'gurupiratadiwanashe2@gmail.com',
            phoneNumber: '+263775551234',
          }),
        },
      ];

      for (const app of testApplications) {
        try {
          await sql`
            INSERT INTO applications (
              id, user_id, type, status, personal_info, submitted_at, updated_at
            ) VALUES (
              ${app.id}, 
              ${app.user_id}, 
              ${app.type}, 
              ${app.status}, 
              ${app.personal_info}, 
              CURRENT_TIMESTAMP, 
              CURRENT_TIMESTAMP
            )
          `;
          console.log(`✅ Created application: ${app.id}`);
        } catch (error) {
          console.log(`❌ Failed to create application: ${error.message}`);
        }
      }

      const newCount = await sql`SELECT COUNT(*) as count FROM applications`;
      console.log(
        `\n✅ Total applications after creation: ${newCount[0].count}`
      );
    }

    // 3. Check existing applications
    console.log('\n3. Existing applications:');
    const applications = await sql`
      SELECT 
        id, 
        user_id, 
        type, 
        status, 
        personal_info, 
        submitted_at, 
        updated_at
      FROM applications 
      ORDER BY submitted_at DESC 
      LIMIT 10
    `;

    console.log(`Found ${applications.length} applications:`);
    applications.forEach((app, idx) => {
      console.log(`${idx + 1}. ID: ${app.id}`);
      console.log(`   - Type: ${app.type}`);
      console.log(`   - Status: ${app.status}`);
      console.log(`   - User ID: ${app.user_id}`);
      console.log(
        `   - Personal Info: ${typeof app.personal_info === 'string' ? app.personal_info : JSON.stringify(app.personal_info)}`
      );
      console.log(`   - Submitted: ${app.submitted_at}`);
      console.log('');
    });

    // 4. Test the API query
    console.log('4. Testing API query logic:');
    try {
      const apiResult = await sql`
        SELECT 
          a.id,
          a.user_id as "userId",
          COALESCE(a.type, 'unknown') as "applicationType",
          COALESCE(a.status, 'pending') as "status",
          COALESCE(a.personal_info->>'firstName', 'N/A') as "firstName",
          COALESCE(a.personal_info->>'lastName', 'N/A') as "lastName", 
          COALESCE(a.personal_info->>'email', 'N/A') as "email",
          COALESCE(a.personal_info->>'phoneNumber', 'N/A') as "phone",
          a.submitted_at as "submittedAt",
          a.updated_at as "updatedAt"
        FROM applications a
        WHERE a.submitted_at IS NOT NULL
        ORDER BY a.submitted_at DESC
        LIMIT 10
      `;

      console.log(
        `✅ API query successful, returned ${apiResult.length} applications`
      );
      apiResult.forEach((app, idx) => {
        console.log(
          `${idx + 1}. ${app.firstName} ${app.lastName} - ${app.applicationType} - ${app.status}`
        );
        console.log(`   - Email: ${app.email}, Phone: ${app.phone}`);
      });
    } catch (jsonError) {
      console.log(`❌ JSON query failed: ${jsonError.message}`);
      console.log('Trying fallback query...');

      const fallbackResult = await sql`
        SELECT 
          a.id,
          a.user_id as "userId",
          COALESCE(a.type, 'unknown') as "applicationType",
          COALESCE(a.status, 'pending') as "status",
          a.submitted_at as "submittedAt",
          a.updated_at as "updatedAt"
        FROM applications a
        WHERE a.submitted_at IS NOT NULL
        ORDER BY a.submitted_at DESC
        LIMIT 10
      `;

      console.log(
        `✅ Fallback query successful, returned ${fallbackResult.length} applications`
      );
    }
  } catch (error) {
    console.error('❌ Error checking applications:', error);
  }
}

checkApplicationsData();

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function testCitizenApplications() {
  const sql = neon(process.env.DATABASE_URL);
  console.log('🧪 Testing Citizen Application System...\n');

  try {
    // Check applications table structure
    console.log('📋 Checking applications table structure...');
    const tableInfo = await sql`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'applications'
      ORDER BY ordinal_position
    `;

    console.log('✅ Applications table columns:');
    tableInfo.forEach((row) => {
      console.log(
        `   - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`
      );
    });

    // Check existing applications data
    console.log('\n📊 Checking existing applications...');
    const applications = await sql`
      SELECT 
        id, 
        user_id, 
        type, 
        status, 
        personal_info->>'firstName' as first_name,
        personal_info->>'lastName' as last_name,
        personal_info->>'email' as email,
        submitted_at,
        digital_id_generated
      FROM applications 
      ORDER BY submitted_at DESC
      LIMIT 5
    `;

    console.log(`✅ Found ${applications.length} applications:`);
    applications.forEach((app, index) => {
      console.log(`   ${index + 1}. ID: ${app.id}`);
      console.log(`      User: ${app.first_name} ${app.last_name}`);
      console.log(`      Type: ${app.type}`);
      console.log(`      Status: ${app.status}`);
      console.log(`      Email: ${app.email}`);
      console.log(`      Submitted: ${app.submitted_at}`);
      console.log(`      Digital ID: ${app.digital_id_generated}`);
      console.log('');
    });

    // Check users table for application ownership
    console.log('👥 Checking users for applications...');
    const users = await sql`
      SELECT DISTINCT u.id, u.email, u.role, COUNT(a.id) as application_count
      FROM users u
      LEFT JOIN applications a ON u.id = a.user_id
      WHERE u.role = 'citizen'
      GROUP BY u.id, u.email, u.role
      ORDER BY application_count DESC
    `;

    console.log(`✅ Found ${users.length} citizen users:`);
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ID: ${user.id}`);
      console.log(`      Email: ${user.email}`);
      console.log(`      Applications: ${user.application_count}`);
      console.log('');
    });

    // Test API endpoints simulation
    console.log('🔗 Testing API endpoint data format...');

    // Simulate GET /api/applications response format
    if (applications.length > 0) {
      const sampleApp = applications[0];
      const transformedApp = {
        id: sampleApp.id,
        type: formatApplicationType(sampleApp.type),
        status: formatApplicationStatus(sampleApp.status),
        progress: getProgressFromStatus(sampleApp.status),
        submittedDate: sampleApp.submitted_at,
        nextStep: getNextStepFromStatus(sampleApp.status),
        estimatedCompletion: getEstimatedCompletion(
          sampleApp.submitted_at,
          sampleApp.status
        ),
        digitalIdGenerated: sampleApp.digital_id_generated,
      };

      console.log('✅ Sample transformed application data:');
      console.log(JSON.stringify(transformedApp, null, 2));
    }

    console.log('\n✅ All citizen application tests completed successfully!');
  } catch (error) {
    console.error('❌ Error testing citizen applications:', error);
  }
}

// Helper functions (same as in the React component)
function formatApplicationType(type) {
  const typeMap = {
    'first-time': 'First-Time ID',
    renewal: 'ID Renewal',
    replacement: 'Lost ID Replacement',
    damaged: 'Damaged ID Replacement',
  };
  return typeMap[type] || type;
}

function formatApplicationStatus(status) {
  const statusMap = {
    submitted: 'Under Review',
    'under-review': 'Under Review',
    approved: 'Approved',
    completed: 'Completed',
    rejected: 'Rejected',
  };
  return statusMap[status] || status;
}

function getProgressFromStatus(status) {
  const progressMap = {
    submitted: 25,
    'under-review': 50,
    approved: 75,
    completed: 100,
    rejected: 0,
  };
  return progressMap[status] || 25;
}

function getNextStepFromStatus(status) {
  const nextStepMap = {
    submitted: 'Document Review',
    'under-review': 'Biometric Appointment',
    approved: 'Biometric Collection',
    completed: 'Ready for Collection',
    rejected: 'Application Rejected',
  };
  return nextStepMap[status] || 'Pending Review';
}

function getEstimatedCompletion(submittedDate, status) {
  const submitted = new Date(submittedDate);
  const daysToAdd =
    status === 'completed'
      ? 0
      : status === 'approved'
        ? 7
        : status === 'under-review'
          ? 14
          : 21;

  const estimated = new Date(submitted);
  estimated.setDate(estimated.getDate() + daysToAdd);
  return estimated.toISOString().split('T')[0];
}

testCitizenApplications();

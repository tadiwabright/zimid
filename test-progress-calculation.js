const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function testProgressCalculation() {
  try {
    console.log('=== TESTING PROGRESS CALCULATION ===');

    const testUserId = '938e9543-4ce0-4ee9-a966-8d362b19811b';

    // Get applications like the API would return them
    const applicationsResult = await sql`
      SELECT 
        a.id,
        a.application_type,
        a.type,
        a.status,
        a.submitted_at,
        a.updated_at,
        ap.appointment_date,
        ap.appointment_time,
        CASE
          WHEN a.status = 'submitted' THEN 20
          WHEN a.status = 'under-review' THEN 40
          WHEN a.status = 'approved' THEN 60
          WHEN a.status = 'biometric-pending' THEN 80
          WHEN a.status = 'completed' THEN 100
          ELSE 0
        END as progress
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      WHERE a.user_id = ${testUserId}
      ORDER BY a.submitted_at DESC
    `;

    console.log(`Found ${applicationsResult.length} applications`);

    // Test progress calculation logic
    const getStatusProgress = (status) => {
      switch (status) {
        case 'submitted':
          return 20;
        case 'under-review':
          return 40;
        case 'approved':
          return 60;
        case 'biometric-pending':
          return 80;
        case 'completed':
          return 100;
        default:
          return 0;
      }
    };

    const calculateOverallProgress = (applications) => {
      if (applications.length === 0) return 0;

      const totalProgress = applications.reduce((sum, app) => {
        return sum + (app.progress || getStatusProgress(app.status));
      }, 0);

      return Math.round(totalProgress / applications.length);
    };

    const overallProgress = calculateOverallProgress(applicationsResult);

    console.log('\nProgress Details:');
    applicationsResult.forEach((app, index) => {
      const progressValue = app.progress || getStatusProgress(app.status);
      console.log(
        `${index + 1}. Status: ${app.status} => Progress: ${progressValue}%`
      );
    });

    console.log(`\nOverall Progress: ${overallProgress}%`);

    // Test status filtering
    const totalApps = applicationsResult.length;
    const inProgressApps = applicationsResult.filter(
      (app) => app.status === 'submitted' || app.status === 'under-review'
    ).length;

    console.log(`\nStatus Summary:`);
    console.log(`Total Applications: ${totalApps}`);
    console.log(`In Progress: ${inProgressApps}`);
    console.log(
      `Completed: ${applicationsResult.filter((app) => app.status === 'completed').length}`
    );
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testProgressCalculation();

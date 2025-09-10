const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL);

async function checkApplicationStatuses() {
  try {
    const statuses =
      await sql`SELECT DISTINCT status FROM applications ORDER BY status`;
    console.log(
      'Available application statuses:',
      statuses.map((s) => s.status)
    );

    const statusCounts =
      await sql`SELECT status, COUNT(*) as count FROM applications GROUP BY status ORDER BY count DESC`;
    console.log('Status distribution:', statusCounts);

    // Also check progress values if they exist
    const progressValues = await sql`
      SELECT 
        status,
        CASE
          WHEN status = 'submitted' THEN 20
          WHEN status = 'under-review' THEN 40
          WHEN status = 'approved' THEN 60
          WHEN status = 'biometric-pending' THEN 80
          WHEN status = 'completed' THEN 100
          ELSE 0
        END as progress_value
      FROM applications
      GROUP BY status
      ORDER BY progress_value
    `;
    console.log('Progress values by status:', progressValues);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkApplicationStatuses();

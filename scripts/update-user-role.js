const { neon } = require('@neondatabase/serverless');

// Database connection
const sql = neon(
  process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_Wzm8QGTnZRo5@ep-polished-flower-a7easa9n-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
);

async function updateUserToStaff() {
  try {
    console.log('📋 Checking all users and their roles...');
    
    // First, let's see all users
    const allUsers = await sql`
      SELECT id, email, first_name, last_name, role, created_at 
      FROM users 
      ORDER BY created_at DESC
    `;
    
    console.log('👥 All users in database:');
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} | ${user.first_name} ${user.last_name} | Role: ${user.role}`);
    });
    
    // Find the most recently created user (likely your signup)
    if (allUsers.length > 0) {
      const latestUser = allUsers[0];
      
      console.log('\n🎯 Most recent user (likely your signup):');
      console.log(`Email: ${latestUser.email}`);
      console.log(`Name: ${latestUser.first_name} ${latestUser.last_name}`);
      console.log(`Current Role: ${latestUser.role}`);
      
      if (latestUser.role !== 'staff' && latestUser.role !== 'admin') {
        console.log('\n🔄 Updating user role to staff...');
        
        const updatedUser = await sql`
          UPDATE users 
          SET role = 'staff', updated_at = NOW()
          WHERE id = ${latestUser.id}
          RETURNING id, email, first_name, last_name, role
        `;
        
        console.log('✅ User role updated successfully:');
        console.log(`Email: ${updatedUser[0].email}`);
        console.log(`Name: ${updatedUser[0].first_name} ${updatedUser[0].last_name}`);
        console.log(`New Role: ${updatedUser[0].role}`);
        console.log('\n🎉 You can now access the staff dashboard with this account!');
        
      } else {
        console.log('\n✅ User already has staff/admin role!');
      }
    }
    
    // Also show staff users
    const staffUsers = await sql`
      SELECT email, first_name, last_name, role 
      FROM users 
      WHERE role IN ('staff', 'admin')
    `;
    
    console.log('\n👨‍💼 All staff/admin users:');
    staffUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} | ${user.first_name} ${user.last_name} | Role: ${user.role}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

updateUserToStaff();

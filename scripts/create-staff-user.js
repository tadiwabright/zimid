const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Database connection
const sql = neon(
  process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_Wzm8QGTnZRo5@ep-polished-flower-a7easa9n-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
);

async function createStaffUser() {
  try {
    const staffEmail = 'staff@eidportal.gov.zw';
    const staffPassword = 'StaffPass123!';
    const hashedPassword = await bcrypt.hash(staffPassword, 12);
    const userId = uuidv4();

    // Create staff user
    const [user] = await sql`
      INSERT INTO users (
        id, email, password_hash, first_name, last_name, 
        phone, role, created_at, updated_at, is_verified
      )
      VALUES (
        ${userId}, 
        ${staffEmail}, 
        ${hashedPassword}, 
        'Staff', 
        'Member', 
        '+263771234567', 
        'staff', 
        NOW(), 
        NOW(), 
        true
      )
      ON CONFLICT (email) DO UPDATE SET
        password_hash = EXCLUDED.password_hash,
        updated_at = NOW()
      RETURNING 
        id, 
        email, 
        first_name as "firstName", 
        last_name as "lastName", 
        role
    `;

    console.log('✅ Staff user created successfully:');
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${staffPassword}`);
    console.log(`Role: ${user.role}`);
    console.log(`Name: ${user.firstName} ${user.lastName}`);
  } catch (error) {
    console.error('❌ Error creating staff user:', error);
  }
}

createStaffUser();

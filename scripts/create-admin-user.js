const { neon } = require('@neondatabase/serverless');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Database connection
const sql = neon(
  process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_Wzm8QGTnZRo5@ep-polished-flower-a7easa9n-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require'
);

async function createAdminUser() {
  try {
    const adminEmail = 'admin@eidportal.gov.zw';
    const adminPassword = 'AdminPass123!';
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    const userId = uuidv4();

    // Create admin user
    const [user] = await sql`
      INSERT INTO users (
        id, email, password_hash, first_name, last_name, 
        phone, role, created_at, updated_at, is_verified
      )
      VALUES (
        ${userId}, 
        ${adminEmail}, 
        ${hashedPassword}, 
        'System', 
        'Administrator', 
        '+263771234568', 
        'admin', 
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

    console.log('✅ Admin user created successfully:');
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`Role: ${user.role}`);
    console.log(`Name: ${user.firstName} ${user.lastName}`);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
}

createAdminUser();

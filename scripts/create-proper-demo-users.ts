import { sql } from '@/lib/database';
import bcrypt from 'bcryptjs';

async function createProperDemoUsers() {
  try {
    console.log('Creating properly hashed demo users...');

    // Hash passwords properly
    const staffPassword = await bcrypt.hash('staffpassword', 12);
    const adminPassword = await bcrypt.hash('adminpassword', 12);

    // Check if users already exist
    const existingStaff =
      await sql`SELECT id FROM users WHERE email = 'staff@eidportal.gov.zw'`;
    const existingAdmin =
      await sql`SELECT id FROM users WHERE email = 'admin@eidportal.gov.zw'`;

    if (existingStaff.length === 0) {
      await sql`
        INSERT INTO users (
          id, 
          email, 
          password_hash, 
          first_name, 
          last_name, 
          phone,
          role, 
          is_verified,
          created_at,
          updated_at
        ) VALUES (
          gen_random_uuid(),
          'staff@eidportal.gov.zw',
          ${staffPassword},
          'Demo',
          'Staff',
          '+263771234567',
          'staff',
          true,
          NOW(),
          NOW()
        )
      `;
      console.log('Demo staff user created with proper password hash');
    }

    if (existingAdmin.length === 0) {
      await sql`
        INSERT INTO users (
          id, 
          email, 
          password_hash, 
          first_name, 
          last_name, 
          phone,
          role, 
          is_verified,
          created_at,
          updated_at
        ) VALUES (
          gen_random_uuid(),
          'admin@eidportal.gov.zw',
          ${adminPassword},
          'Demo',
          'Admin',
          '+263772345678',
          'admin',
          true,
          NOW(),
          NOW()
        )
      `;
      console.log('Demo admin user created with proper password hash');
    }

    console.log('Demo users setup complete!');
    console.log('Staff credentials: staff@eidportal.gov.zw / staffpassword');
    console.log('Admin credentials: admin@eidportal.gov.zw / adminpassword');
  } catch (error) {
    console.error('Error creating demo users:', error);
  }
}

createProperDemoUsers();

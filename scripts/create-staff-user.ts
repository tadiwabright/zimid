import { sql } from '@/lib/database';
import bcrypt from 'bcryptjs';

async function createStaffUser() {
  try {
    const staffEmail = 'staff@eidportal.gov.zw';
    const staffPassword = 'staffpassword'; // Change this in production!
    const hashedPassword = await bcrypt.hash(staffPassword, 12);

    // Check if staff user already exists
    const existingUser = await sql`
      SELECT id FROM users WHERE email = ${staffEmail}
    `;

    if (existingUser.length > 0) {
      console.log('Staff user already exists');
      return;
    }

    // Create staff user
    await sql`
      INSERT INTO users (
        id, 
        email, 
        password_hash, 
        first_name, 
        last_name, 
        role, 
        is_verified,
        created_at,
        updated_at
      ) VALUES (
        gen_random_uuid(),
        ${staffEmail},
        ${hashedPassword},
        'System',
        'Administrator',
        'staff',
        true,
        NOW(),
        NOW()
      )
    `;

    console.log('Staff user created successfully!');
    console.log('Email: staff@eidportal.gov.zw');
    console.log('Password: staffpassword'); // Remove this in production!
  } catch (error) {
    console.error('Error creating staff user:', error);
  }
}

createStaffUser();

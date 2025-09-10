// app/admin/staff/page.tsx
import { StaffTable } from './staff-table';
import { query } from '@/lib/database';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DatabaseUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  isVerified: boolean;
}

interface StaffTableUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  active: boolean;
}

export default async function StaffManagement() {
  try {
    // Fetch staff members with proper error handling
    const result = await query(`
      SELECT 
        id, 
        first_name as "firstName", 
        last_name as "lastName", 
        email, 
        role, 
        COALESCE(is_verified, false) as "isVerified"
      FROM users 
      WHERE role IN ('admin', 'manager', 'officer')
      ORDER BY last_name, first_name
    `);

    // Type assertion for the query result
    const rows = result.rows as DatabaseUser[];

    // Transform the data to match your StaffTable component's expectations
    const staffMembers: StaffTableUser[] = rows.map((user) => ({
      id: user.id.toString(),
      first_name: user.firstName,
      last_name: user.lastName,
      email: user.email,
      role: user.role,
      active: user.isVerified,
    }));

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-zim-black">
              Staff Management
            </h1>
            <Link href="/admin/staff/new">
              <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
                Add New Staff
              </Button>
            </Link>
          </div>
          <StaffTable staff={staffMembers} />
        </div>
      </div>
    );
  } catch (error) {
    console.error('Failed to load staff:', error);
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-zim-black">
              Staff Management
            </h1>
            <Link href="/admin/staff/new">
              <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
                Add New Staff
              </Button>
            </Link>
          </div>
          <div className="text-red-500 p-4 border border-red-200 rounded bg-red-50">
            <h2 className="font-bold">Error Loading Staff Data</h2>
            <p>Please try again later or contact support.</p>
          </div>
        </div>
      </div>
    );
  }
}

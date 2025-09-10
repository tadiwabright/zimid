// app/admin/staff/new/page.tsx
import { StaffForm } from '../staff-form';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function NewStaffPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-zim-black">
            Add New Staff Member
          </h1>
          <Link href="/admin/staff">
            <Button variant="outline">Back to Staff List</Button>
          </Link>
        </div>

        <StaffForm />
      </div>
    </div>
  );
}

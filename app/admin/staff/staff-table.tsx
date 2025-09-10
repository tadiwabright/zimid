// app/admin/staff/staff-table.tsx
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

interface StaffTableProps {
  staff: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
    active: boolean;
  }[];
}

export const StaffTable = ({ staff }: StaffTableProps) => {
  const router = useRouter();

  const columns: ColumnDef<(typeof staff)[0]>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => `${row.original.first_name} ${row.original.last_name}`,
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <Badge variant={row.original.role === 'admin' ? 'default' : 'outline'}>
          {row.original.role}
        </Badge>
      ),
    },
    {
      accessorKey: 'active',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.active ? 'default' : 'secondary'}>
          {row.original.active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/admin/staff/${row.original.id}`)}
        >
          Edit
        </Button>
      ),
    },
  ];

  return <DataTable columns={columns} data={staff} />;
};

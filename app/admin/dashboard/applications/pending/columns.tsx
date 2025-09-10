// app/admin/applications/pending/columns.tsx
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export type Application = {
  id: string;
  first_name: string;
  last_name: string;
  type: string;
  office_name: string;
  submitted_at: string;
};

export const columns: ColumnDef<Application>[] = [
  {
    accessorKey: 'id',
    header: 'Application ID',
  },
  {
    accessorKey: 'name',
    header: 'Applicant',
    cell: ({ row }) => `${row.original.first_name} ${row.original.last_name}`,
  },
  {
    accessorKey: 'type',
    header: 'Type',
  },
  {
    accessorKey: 'office_name',
    header: 'Office',
  },
  {
    accessorKey: 'submitted_at',
    header: 'Submitted',
    cell: ({ row }) => new Date(row.original.submitted_at).toLocaleDateString(),
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <Link href={`/admin/applications/${row.original.id}`}>
        <Button variant="outline" size="sm">
          Review
        </Button>
      </Link>
    ),
  },
];

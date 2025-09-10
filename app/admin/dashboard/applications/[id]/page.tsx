import { notFound } from 'next/navigation';
import { query } from '@/lib/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText } from 'lucide-react';

interface Application {
  id: string;
  first_name: string;
  last_name: string;
  type: string;
  status: string;
  office_name: string;
  created_at: string;
  documents?: string[];
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { rows } = await query('SELECT * FROM applications WHERE id = $1', [
    id,
  ]);

  if (rows.length === 0) {
    return notFound();
  }

  const application: Application = rows[0];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-zim-black mb-6">
          Application: {application.first_name} {application.last_name}
        </h1>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
            <div className="space-y-3">
              <p>
                <span className="font-medium">ID:</span> {application.id}
              </p>
              <p>
                <span className="font-medium">Type:</span> {application.type}
              </p>
              <p>
                <span className="font-medium">Status:</span>
                <Badge
                  className={`ml-2 ${
                    application.status === 'Approved'
                      ? 'bg-zim-green text-white'
                      : application.status === 'Pending Review'
                        ? 'bg-zim-yellow text-zim-black'
                        : 'bg-zim-red text-white'
                  }`}
                >
                  {application.status}
                </Badge>
              </p>
              <p>
                <span className="font-medium">Office:</span>{' '}
                {application.office_name}
              </p>
              <p>
                <span className="font-medium">Date Submitted:</span>{' '}
                {new Date(application.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4">Documents</h2>
            {application.documents?.length ? (
              <div className="space-y-2">
                {application.documents.map((doc, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    className="w-full justify-start"
                    asChild
                  >
                    <a
                      href={`/api/documents/${doc}`}
                      className="flex items-center text-zim-green hover:underline"
                      download
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Document {index + 1}
                    </a>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No documents submitted</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

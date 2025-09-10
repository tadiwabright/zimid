// app/admin/system-config/system-config-form.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Config {
  id: string;
  name: string;
  value: string;
  description: string;
}

export const SystemConfigForm = ({
  initialConfigs,
}: {
  initialConfigs: Config[];
}) => {
  return (
    <div className="space-y-6">
      {initialConfigs.map((config) => (
        <div key={config.id} className="space-y-2">
          <Label htmlFor={config.id}>{config.name}</Label>
          <p className="text-sm text-gray-600">{config.description}</p>
          <Input
            id={config.id}
            defaultValue={config.value}
            className="max-w-md"
          />
        </div>
      ))}
      <Button className="bg-zim-green hover:bg-zim-green/90">
        Save Configuration
      </Button>
    </div>
  );
};

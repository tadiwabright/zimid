// app/admin/settings/account-settings.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const AccountSettings = () => {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" defaultValue="Admin User" />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" defaultValue="admin@eid.gov.zw" />
      </div>
      <Button className="bg-zim-green hover:bg-zim-green/90">
        Save Changes
      </Button>
    </div>
  );
};

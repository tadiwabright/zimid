// app/admin/settings/notification-settings.tsx
'use client';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export const NotificationSettings = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Switch id="application-updates" />
        <Label htmlFor="application-updates">New Application Alerts</Label>
      </div>
      <div className="flex items-center space-x-2">
        <Switch id="system-alerts" defaultChecked />
        <Label htmlFor="system-alerts">System Alerts</Label>
      </div>
    </div>
  );
};

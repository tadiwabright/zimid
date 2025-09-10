// app/admin/settings/page.tsx
import { AccountSettings } from './account-settings';
import { NotificationSettings } from './notification-settings';

export default function SettingsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-zim-black mb-8">Settings</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
          <AccountSettings />
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            Notification Preferences
          </h2>
          <NotificationSettings />
        </div>
      </div>
    </div>
  );
}

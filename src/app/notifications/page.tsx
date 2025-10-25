'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { MobileNotifications } from '@/components/mobile';

export default function NotificationsPage() {
  return (
    <AppLayout title="Notifications">
      <div className="max-w-md mx-auto">
        <MobileNotifications />
      </div>
    </AppLayout>
  );
}
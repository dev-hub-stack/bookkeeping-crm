'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { CommunicationDashboard } from '@/components/communications';

export default function CommunicationsPage() {
  return (
    <AppLayout title="Communications">
      <CommunicationDashboard />
    </AppLayout>
  );
}
'use client';

import { useState } from 'react';
import { Tabs } from '@mantine/core';
import {
  IconDashboard,
  IconMessage,
  IconFileText,
  IconUserCheck,
} from '@tabler/icons-react';
import {
  ClientPortalDashboard,
  ClientMessaging,
  ClientDocuments,
  ClientOnboarding,
  ClientPortalLayout,
} from '@/components/client-portal';
import { useAuth } from '@/lib/auth/context';

export default function ClientPortalPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Check if user needs onboarding (in real app, this would come from user profile)
  const needsOnboarding = !(user as any)?.profile?.onboardingCompleted;

  if (needsOnboarding) {
    return (
      <ClientPortalLayout>
        <ClientOnboarding />
      </ClientPortalLayout>
    );
  }

  return (
    <ClientPortalLayout>
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'dashboard')}>
        <Tabs.List>
          <Tabs.Tab value="dashboard" leftSection={<IconDashboard size={16} />}>
            Dashboard
          </Tabs.Tab>
          <Tabs.Tab value="messages" leftSection={<IconMessage size={16} />}>
            Messages
          </Tabs.Tab>
          <Tabs.Tab value="documents" leftSection={<IconFileText size={16} />}>
            Documents
          </Tabs.Tab>
          <Tabs.Tab value="onboarding" leftSection={<IconUserCheck size={16} />}>
            Setup Wizard
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="dashboard" pt="md">
          <ClientPortalDashboard />
        </Tabs.Panel>

        <Tabs.Panel value="messages" pt="md">
          <ClientMessaging />
        </Tabs.Panel>

        <Tabs.Panel value="documents" pt="md">
          <ClientDocuments />
        </Tabs.Panel>

        <Tabs.Panel value="onboarding" pt="md">
          <ClientOnboarding />
        </Tabs.Panel>
      </Tabs>
    </ClientPortalLayout>
  );
}
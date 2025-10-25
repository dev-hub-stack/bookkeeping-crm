'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Tabs, Container } from '@mantine/core';
import { 
  IconBuilding, 
  IconUsers, 
  IconSettings, 
  IconPlug 
} from '@tabler/icons-react';
import { 
  FirmSettings, 
  UserManagement, 
  WorkflowConfiguration, 
  IntegrationSettings 
} from '@/components/settings';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<string | null>('firm');

  return (
    <ProtectedRoute requiredRole="firm_admin">
      <AppLayout title="Settings">
        <Container size="xl" py="md">
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List>
              <Tabs.Tab 
                value="firm" 
                leftSection={<IconBuilding size={16} />}
              >
                Firm Settings
              </Tabs.Tab>
              <Tabs.Tab 
                value="users" 
                leftSection={<IconUsers size={16} />}
              >
                User Management
              </Tabs.Tab>
              <Tabs.Tab 
                value="workflow" 
                leftSection={<IconSettings size={16} />}
              >
                Workflow Configuration
              </Tabs.Tab>
              <Tabs.Tab 
                value="integrations" 
                leftSection={<IconPlug size={16} />}
              >
                Integrations
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="firm" pt="lg">
              <FirmSettings />
            </Tabs.Panel>

            <Tabs.Panel value="users" pt="lg">
              <UserManagement />
            </Tabs.Panel>

            <Tabs.Panel value="workflow" pt="lg">
              <WorkflowConfiguration />
            </Tabs.Panel>

            <Tabs.Panel value="integrations" pt="lg">
              <IntegrationSettings />
            </Tabs.Panel>
          </Tabs>
        </Container>
      </AppLayout>
    </ProtectedRoute>
  );
}
'use client';

import { useState } from 'react';
import { 
  Card, 
  Group, 
  Button, 
  Tabs, 
  Badge,
  ActionIcon,
  Menu,
  Text
} from '@mantine/core';
import { 
  IconPlus, 
  IconDots, 
  IconEdit, 
  IconTrash,
  IconEye,
  IconUsers,
  IconCalendar,
  IconChartBar
} from '@tabler/icons-react';
import { ProjectDashboard } from './ProjectDashboard';
import { ProjectTimeline } from './ProjectTimeline';
import { ProjectResourceAllocation } from './ProjectResourceAllocation';
import { ProjectTemplates } from './ProjectTemplates';
import { ProjectConversionWorkflow } from './ProjectConversionWorkflow';

export function ProjectManagement() {
  const [activeTab, setActiveTab] = useState<string | null>('dashboard');

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <Group justify="space-between">
        <div>
          <Text size="lg" fw={600}>
            Project Overview
          </Text>
          <Text size="sm" c="dimmed">
            15 active projects • 8 completed this quarter
          </Text>
        </div>
        
        <Group>
          <Button 
            leftSection={<IconPlus size={16} />}
            variant="filled"
          >
            New Project
          </Button>
          
          <Menu shadow="md" width={200}>
            <Menu.Target>
              <ActionIcon variant="light" size="lg">
                <IconDots size={16} />
              </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item leftSection={<IconUsers size={14} />}>
                Bulk Assign Resources
              </Menu.Item>
              <Menu.Item leftSection={<IconCalendar size={14} />}>
                Schedule Review
              </Menu.Item>
              <Menu.Item leftSection={<IconChartBar size={14} />}>
                Export Reports
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="dashboard" leftSection={<IconChartBar size={16} />}>
            Dashboard
          </Tabs.Tab>
          <Tabs.Tab value="timeline" leftSection={<IconCalendar size={16} />}>
            Timeline
          </Tabs.Tab>
          <Tabs.Tab value="resources" leftSection={<IconUsers size={16} />}>
            Resources
          </Tabs.Tab>
          <Tabs.Tab value="templates" leftSection={<IconEdit size={16} />}>
            Templates
          </Tabs.Tab>
          <Tabs.Tab value="conversion" leftSection={<IconEye size={16} />}>
            Conversion
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="dashboard" pt="md">
          <ProjectDashboard />
        </Tabs.Panel>

        <Tabs.Panel value="timeline" pt="md">
          <ProjectTimeline />
        </Tabs.Panel>

        <Tabs.Panel value="resources" pt="md">
          <ProjectResourceAllocation />
        </Tabs.Panel>

        <Tabs.Panel value="templates" pt="md">
          <ProjectTemplates />
        </Tabs.Panel>

        <Tabs.Panel value="conversion" pt="md">
          <ProjectConversionWorkflow />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
'use client';

import { useState } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { AppLayout } from '@/components/layout/AppLayout';
import { Tabs, Stack } from '@mantine/core';
import { TimeTracker } from '@/components/time/TimeTracker';
import { Timesheet } from '@/components/time/Timesheet';
import { CapacityDashboard } from '@/components/time/CapacityDashboard';
import { TimeReports } from '@/components/time/TimeReports';
import { BurnoutMonitor } from '@/components/time/BurnoutMonitor';
import { MobileTimeTracker } from '@/components/mobile';
import { TimeEntry } from '@/lib/sample-data/types';

export default function TimeTrackingPage() {
  const [activeTab, setActiveTab] = useState('tracker');
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleTimeEntryCreated = (entry: Partial<TimeEntry>) => {
    console.log('New time entry created:', entry);
    // In a real app, this would update the backend and refresh data
  };

  return (
    <AppLayout title="Time Tracking">
      {isMobile ? (
        <MobileTimeTracker />
      ) : (
        <Stack gap="md">
          <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'tracker')}>
            <Tabs.List>
              <Tabs.Tab value="tracker">Timer</Tabs.Tab>
              <Tabs.Tab value="timesheet">Timesheet</Tabs.Tab>
              <Tabs.Tab value="capacity">Capacity Planning</Tabs.Tab>
              <Tabs.Tab value="reports">Reports & Analytics</Tabs.Tab>
              <Tabs.Tab value="burnout">Burnout Monitor</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="tracker" pt="md">
              <TimeTracker onTimeEntryCreated={handleTimeEntryCreated} />
            </Tabs.Panel>

            <Tabs.Panel value="timesheet" pt="md">
              <Timesheet showApprovalActions={true} />
            </Tabs.Panel>

            <Tabs.Panel value="capacity" pt="md">
              <CapacityDashboard />
            </Tabs.Panel>

            <Tabs.Panel value="reports" pt="md">
              <TimeReports />
            </Tabs.Panel>

            <Tabs.Panel value="burnout" pt="md">
              <BurnoutMonitor />
            </Tabs.Panel>
          </Tabs>
        </Stack>
      )}
    </AppLayout>
  );
}
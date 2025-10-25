'use client';

import { useState, useEffect } from 'react';
import { 
  Container,
  Tabs,
  Card,
  Text,
  Group,
  Stack,
  Grid,
  Select,
  Button,
  Badge,
  Loader,
  Center
} from '@mantine/core';
import { 
  IconChartBar,
  IconUsers,
  IconClock,
  IconCurrencyDollar,
  IconSettings,
  IconDownload
} from '@tabler/icons-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ClientOnlyDashboard } from '@/components/dashboard/ClientOnlyDashboard';
import { KPIDashboard } from '@/components/reports/KPIDashboard';
import { ClientReports } from '@/components/reports/ClientReports';
import { TeamProductivityReports } from '@/components/reports/TeamProductivityReports';
import { FinancialReports } from '@/components/reports/FinancialReports';
import { CustomReportBuilder } from '@/components/reports/CustomReportBuilder';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<string>('kpi');
  const [dateRange, setDateRange] = useState<string>('current_month');
  const [loading, setLoading] = useState(false);

  const dateRangeOptions = [
    { value: 'current_week', label: 'Current Week' },
    { value: 'current_month', label: 'Current Month' },
    { value: 'current_quarter', label: 'Current Quarter' },
    { value: 'current_year', label: 'Current Year' },
    { value: 'last_week', label: 'Last Week' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'last_quarter', label: 'Last Quarter' },
    { value: 'last_year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const handleExportReport = async () => {
    setLoading(true);
    try {
      // Simulate export functionality
      await new Promise(resolve => setTimeout(resolve, 2000));
      // In a real implementation, this would generate and download the report
      console.log(`Exporting ${activeTab} report for ${dateRange}`);
    } catch (error) {
      console.error('Failed to export report:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppLayout title="Reports & Analytics">
        <ClientOnlyDashboard>
          <Container size="xl" px={0}>
            <Stack gap="xl">
              {/* Header */}
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Group justify="space-between" mb="md">
                  <div>
                    <Text size="xl" fw={700} mb="xs">
                      Reports & Analytics
                    </Text>
                    <Text size="sm" c="dimmed">
                      Comprehensive insights into your firm&apos;s performance and productivity
                    </Text>
                  </div>
                  <Group>
                    <Select
                      placeholder="Select date range"
                      data={dateRangeOptions}
                      value={dateRange}
                      onChange={(value) => setDateRange(value || 'current_month')}
                      w={200}
                    />
                    <Button
                      leftSection={<IconDownload size={16} />}
                      variant="light"
                      onClick={handleExportReport}
                      loading={loading}
                    >
                      Export
                    </Button>
                  </Group>
                </Group>

                {/* Quick Stats */}
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <IconChartBar size={32} className="mx-auto mb-2 text-blue-600" />
                      <Text size="lg" fw={700} c="blue">
                        85%
                      </Text>
                      <Text size="sm" c="dimmed">
                        Overall Efficiency
                      </Text>
                    </div>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <IconUsers size={32} className="mx-auto mb-2 text-green-600" />
                      <Text size="lg" fw={700} c="green">
                        42
                      </Text>
                      <Text size="sm" c="dimmed">
                        Active Clients
                      </Text>
                    </div>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <IconClock size={32} className="mx-auto mb-2 text-orange-600" />
                      <Text size="lg" fw={700} c="orange">
                        1,247
                      </Text>
                      <Text size="sm" c="dimmed">
                        Hours This Month
                      </Text>
                    </div>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <div className="text-center p-4 bg-violet-50 rounded-lg">
                      <IconCurrencyDollar size={32} className="mx-auto mb-2 text-violet-600" />
                      <Text size="lg" fw={700} c="violet">
                        $87,450
                      </Text>
                      <Text size="sm" c="dimmed">
                        Revenue This Month
                      </Text>
                    </div>
                  </Grid.Col>
                </Grid>
              </Card>

              {/* Report Tabs */}
              <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'kpi')}>
                <Tabs.List>
                  <Tabs.Tab value="kpi" leftSection={<IconChartBar size={16} />}>
                    KPI Dashboard
                  </Tabs.Tab>
                  <Tabs.Tab value="clients" leftSection={<IconUsers size={16} />}>
                    Client Reports
                  </Tabs.Tab>
                  <Tabs.Tab value="team" leftSection={<IconClock size={16} />}>
                    Team Productivity
                  </Tabs.Tab>
                  <Tabs.Tab value="financial" leftSection={<IconCurrencyDollar size={16} />}>
                    Financial Reports
                  </Tabs.Tab>
                  <Tabs.Tab value="custom" leftSection={<IconSettings size={16} />}>
                    Custom Reports
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="kpi" pt="xl">
                  <KPIDashboard dateRange={dateRange} />
                </Tabs.Panel>

                <Tabs.Panel value="clients" pt="xl">
                  <ClientReports dateRange={dateRange} />
                </Tabs.Panel>

                <Tabs.Panel value="team" pt="xl">
                  <TeamProductivityReports dateRange={dateRange} />
                </Tabs.Panel>

                <Tabs.Panel value="financial" pt="xl">
                  <FinancialReports dateRange={dateRange} />
                </Tabs.Panel>

                <Tabs.Panel value="custom" pt="xl">
                  <CustomReportBuilder />
                </Tabs.Panel>
              </Tabs>
            </Stack>
          </Container>
        </ClientOnlyDashboard>
      </AppLayout>
    </ProtectedRoute>
  );
}
'use client';

import { useState } from 'react';
import {
  Card,
  Group,
  Text,
  Select,
  Button,
  Table,
  Stack,
  Grid,
  Progress,
  Tabs,
  Alert,
} from '@mantine/core';
import {
  IconReportAnalytics,
  IconDownload,
  IconCurrencyDollar,
  IconClock,
  IconUsers,
  IconTrendingUp,
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { Client, User } from '@/lib/sample-data/types';

interface ClientBillingSummary {
  client: Client;
  totalHours: number;
  billableHours: number;
  nonBillableHours: number;
  totalRevenue: number;
  averageRate: number;
  utilizationRate: number;
}

interface UserProductivity {
  user: User;
  totalHours: number;
  billableHours: number;
  billableRate: number;
  entriesCount: number;
  averageEntrySize: number;
}

export function TimeReports() {
  const [sampleData] = useState(() => generateAllSampleData());
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('summary');

  // Calculate client billing summaries
  const getClientBillingSummaries = (): ClientBillingSummary[] => {
    return sampleData.clients.map(client => {
      // Get all time entries for this client's companies and projects
      const clientEntries = sampleData.timeEntries.filter(entry => {
        if (entry.taskId) {
          const task = sampleData.tasks.find(t => t.id === entry.taskId);
          if (task) {
            const company = sampleData.companies.find(c => c.id === task.companyId);
            return company?.clientId === client.id;
          }
        }
        if (entry.projectId) {
          const project = sampleData.projects.find(p => p.id === entry.projectId);
          return project?.clientId === client.id;
        }
        return false;
      });

      const totalHours = clientEntries.reduce((sum, entry) => sum + entry.hours, 0);
      const billableHours = clientEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.hours, 0);
      const nonBillableHours = totalHours - billableHours;
      
      const totalRevenue = clientEntries
        .filter(e => e.billable && e.hourlyRate)
        .reduce((sum, entry) => sum + (entry.hours * (entry.hourlyRate || 0)), 0);
      
      const averageRate = billableHours > 0 ? totalRevenue / billableHours : 0;
      const utilizationRate = totalHours > 0 ? (billableHours / totalHours) * 100 : 0;

      return {
        client,
        totalHours,
        billableHours,
        nonBillableHours,
        totalRevenue,
        averageRate,
        utilizationRate,
      };
    }).filter(summary => summary.totalHours > 0);
  };

  // Calculate user productivity metrics
  const getUserProductivity = (): UserProductivity[] => {
    const bookkeepers = sampleData.users.filter(u => u.role === 'bookkeeper');
    
    return bookkeepers.map(user => {
      const userEntries = sampleData.timeEntries.filter(entry => entry.userId === user.id);
      
      const totalHours = userEntries.reduce((sum, entry) => sum + entry.hours, 0);
      const billableHours = userEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.hours, 0);
      const billableRate = totalHours > 0 ? (billableHours / totalHours) * 100 : 0;
      const entriesCount = userEntries.length;
      const averageEntrySize = entriesCount > 0 ? totalHours / entriesCount : 0;

      return {
        user,
        totalHours,
        billableHours,
        billableRate,
        entriesCount,
        averageEntrySize,
      };
    }).filter(productivity => productivity.totalHours > 0);
  };

  const clientSummaries = getClientBillingSummaries();
  const userProductivity = getUserProductivity();

  // Filter by selected client
  const filteredSummaries = selectedClient === 'all' 
    ? clientSummaries 
    : clientSummaries.filter(summary => summary.client.id === selectedClient);

  // Overall metrics
  const totalRevenue = clientSummaries.reduce((sum, summary) => sum + summary.totalRevenue, 0);
  const totalBillableHours = clientSummaries.reduce((sum, summary) => sum + summary.billableHours, 0);
  const totalHours = clientSummaries.reduce((sum, summary) => sum + summary.totalHours, 0);
  const overallUtilization = totalHours > 0 ? (totalBillableHours / totalHours) * 100 : 0;
  const averageHourlyRate = totalBillableHours > 0 ? totalRevenue / totalBillableHours : 0;

  const handleExport = () => {
    console.log('Exporting time reports...');
    // In a real app, this would generate and download a report
  };

  return (
    <Stack gap="md">
      {/* Header and Controls */}
      <Card>
        <Group justify="space-between">
          <Group gap="xs">
            <IconReportAnalytics size={20} />
            <Text fw={600}>Time Reports & Analytics</Text>
          </Group>
          <Group gap="sm">
            <Select
              placeholder="Period"
              value={selectedPeriod}
              onChange={(value) => setSelectedPeriod(value || 'month')}
              data={[
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                { value: 'quarter', label: 'This Quarter' },
                { value: 'year', label: 'This Year' },
              ]}
              w={120}
            />
            <Select
              placeholder="Client"
              value={selectedClient}
              onChange={(value) => setSelectedClient(value || 'all')}
              data={[
                { value: 'all', label: 'All Clients' },
                ...sampleData.clients.map(client => ({
                  value: client.id,
                  label: client.name,
                })),
              ]}
              w={150}
            />
            <Button
              leftSection={<IconDownload size={16} />}
              variant="outline"
              onClick={handleExport}
            >
              Export
            </Button>
          </Group>
        </Group>
      </Card>

      {/* Key Metrics */}
      <Grid>
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconCurrencyDollar size={24} color="green" />
              <Text size="sm" c="dimmed">Total Revenue</Text>
              <Text size="xl" fw={700} c="green">
                ${totalRevenue.toLocaleString()}
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconClock size={24} color="blue" />
              <Text size="sm" c="dimmed">Billable Hours</Text>
              <Text size="xl" fw={700}>
                {totalBillableHours.toFixed(1)}h
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconTrendingUp size={24} color="orange" />
              <Text size="sm" c="dimmed">Avg. Hourly Rate</Text>
              <Text size="xl" fw={700}>
                ${averageHourlyRate.toFixed(0)}
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconUsers size={24} color="purple" />
              <Text size="sm" c="dimmed">Utilization</Text>
              <Text size="xl" fw={700} c={overallUtilization > 75 ? 'green' : 'orange'}>
                {overallUtilization.toFixed(1)}%
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Detailed Reports */}
      <Card>
        <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'summary')}>
          <Tabs.List>
            <Tabs.Tab value="summary">Client Summary</Tabs.Tab>
            <Tabs.Tab value="productivity">Team Productivity</Tabs.Tab>
            <Tabs.Tab value="detailed">Detailed Breakdown</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="summary" pt="md">
            <Stack gap="md">
              <Text fw={600}>Client Billing Summary</Text>
              
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Client</Table.Th>
                    <Table.Th>Total Hours</Table.Th>
                    <Table.Th>Billable Hours</Table.Th>
                    <Table.Th>Utilization</Table.Th>
                    <Table.Th>Avg. Rate</Table.Th>
                    <Table.Th>Revenue</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredSummaries
                    .sort((a, b) => b.totalRevenue - a.totalRevenue)
                    .map((summary) => (
                    <Table.Tr key={summary.client.id}>
                      <Table.Td>
                        <Text fw={500}>{summary.client.name}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text>{summary.totalHours.toFixed(1)}h</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text c="green">{summary.billableHours.toFixed(1)}h</Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Progress
                            value={summary.utilizationRate}
                            color={summary.utilizationRate > 75 ? 'green' : 'orange'}
                            size="sm"
                            w={60}
                          />
                          <Text size="sm">{summary.utilizationRate.toFixed(1)}%</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Text>${summary.averageRate.toFixed(0)}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text fw={500} c="green">
                          ${summary.totalRevenue.toLocaleString()}
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="productivity" pt="md">
            <Stack gap="md">
              <Text fw={600}>Team Productivity Metrics</Text>
              
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Team Member</Table.Th>
                    <Table.Th>Total Hours</Table.Th>
                    <Table.Th>Billable Hours</Table.Th>
                    <Table.Th>Billable Rate</Table.Th>
                    <Table.Th>Entries</Table.Th>
                    <Table.Th>Avg. Entry Size</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {userProductivity
                    .sort((a, b) => b.totalHours - a.totalHours)
                    .map((productivity) => (
                    <Table.Tr key={productivity.user.id}>
                      <Table.Td>
                        <Text fw={500}>
                          {productivity.user.firstName} {productivity.user.lastName}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text>{productivity.totalHours.toFixed(1)}h</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text c="green">{productivity.billableHours.toFixed(1)}h</Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Progress
                            value={productivity.billableRate}
                            color={productivity.billableRate > 75 ? 'green' : 'orange'}
                            size="sm"
                            w={60}
                          />
                          <Text size="sm">{productivity.billableRate.toFixed(1)}%</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Text>{productivity.entriesCount}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text>{productivity.averageEntrySize.toFixed(1)}h</Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="detailed" pt="md">
            <Alert color="blue" variant="light">
              <Text size="sm">
                Detailed breakdown shows individual time entries with full context. 
                Use filters above to narrow down the results.
              </Text>
            </Alert>
          </Tabs.Panel>
        </Tabs>
      </Card>
    </Stack>
  );
}
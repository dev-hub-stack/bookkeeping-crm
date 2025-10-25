'use client';

import { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  Text,
  Group,
  Stack,
  Table,
  Badge,
  Button,
  Select,
  TextInput,
  Loader,
  Center,
  ActionIcon,
  Pagination,
  Progress
} from '@mantine/core';
import {
  IconSearch,
  IconEye,
  IconDownload,
  IconClock,
  IconCurrencyDollar,
  IconChecklist,
  IconTrendingUp
} from '@tabler/icons-react';
import { MockAPI } from '@/lib/mock-api';
import { formatDate } from '@/lib/utils/date';
import { Client, Company, Task, TimeEntry } from '@/lib/sample-data/types';

interface ClientReportData {
  client: Client;
  company?: Company;
  totalHours: number;
  billableHours: number;
  totalRevenue: number;
  tasksCompleted: number;
  tasksInProgress: number;
  averageTaskTime: number;
  lastActivity: Date;
  profitability: number;
  timeEntries: TimeEntry[];
  recentTasks: Task[];
}

interface ClientReportsProps {
  dateRange: string;
}

export function ClientReports({ dateRange }: ClientReportsProps) {
  const [clientReports, setClientReports] = useState<ClientReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('revenue');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedClient, setSelectedClient] = useState<ClientReportData | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const loadClientReports = async () => {
      setLoading(true);
      try {
        const clients = await MockAPI.getClients();
        const companies = await MockAPI.getCompanies();
        const tasks = await MockAPI.getTasks();
        const timeEntries = await MockAPI.getTimeEntries();

        const reports: ClientReportData[] = clients.map(client => {
          const clientCompanies = companies.filter(c => c.clientId === client.id);
          const clientTasks = tasks.filter(task => 
            clientCompanies.some(company => company.id === task.companyId)
          );
          const clientTimeEntries = timeEntries.filter(entry =>
            clientTasks.some(task => task.id === entry.taskId)
          );

          const totalHours = clientTimeEntries.reduce((sum, entry) => sum + entry.hours, 0);
          const billableHours = clientTimeEntries
            .filter(entry => entry.billable)
            .reduce((sum, entry) => sum + entry.hours, 0);
          const totalRevenue = clientTimeEntries
            .filter(entry => entry.billable && entry.hourlyRate)
            .reduce((sum, entry) => sum + (entry.hours * (entry.hourlyRate || 0)), 0);

          const completedTasks = clientTasks.filter(task => task.status === 'completed');
          const inProgressTasks = clientTasks.filter(task => task.status === 'in_progress');
          
          const averageTaskTime = completedTasks.length > 0 
            ? completedTasks.reduce((sum, task) => sum + task.actualHours, 0) / completedTasks.length
            : 0;

          const lastActivity = clientTimeEntries.length > 0
            ? new Date(Math.max(...clientTimeEntries.map(entry => entry.date.getTime())))
            : client.updatedAt;

          const profitability = totalRevenue > 0 ? (totalRevenue - (totalHours * 75)) / totalRevenue * 100 : 0;

          return {
            client,
            company: clientCompanies[0], // Primary company
            totalHours,
            billableHours,
            totalRevenue,
            tasksCompleted: completedTasks.length,
            tasksInProgress: inProgressTasks.length,
            averageTaskTime,
            lastActivity,
            profitability,
            timeEntries: clientTimeEntries.slice(0, 10), // Recent entries
            recentTasks: clientTasks.slice(0, 5), // Recent tasks
          };
        });

        setClientReports(reports);
      } catch (error) {
        console.error('Failed to load client reports:', error);
      } finally {
        setLoading(false);
      }
    };

    loadClientReports();
  }, [dateRange]);

  const filteredReports = clientReports
    .filter(report => 
      report.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.company?.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'revenue':
          return b.totalRevenue - a.totalRevenue;
        case 'hours':
          return b.totalHours - a.totalHours;
        case 'profitability':
          return b.profitability - a.profitability;
        case 'name':
          return a.client.name.localeCompare(b.client.name);
        default:
          return 0;
      }
    });

  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (selectedClient) {
    return (
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Text size="xl" fw={700}>
              {selectedClient.client.name} - Detailed Report
            </Text>
            <Text size="sm" c="dimmed">
              {selectedClient.company?.name}
            </Text>
          </div>
          <Button variant="light" onClick={() => setSelectedClient(null)}>
            Back to All Clients
          </Button>
        </Group>

        {/* Client Summary Cards */}
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed" fw={500}>
                  Total Revenue
                </Text>
                <IconCurrencyDollar size={20} color="green" />
              </Group>
              <Text size="xl" fw={700}>
                ${selectedClient.totalRevenue.toLocaleString()}
              </Text>
              <Text size="xs" c="dimmed" mt="xs">
                {selectedClient.billableHours}h billable
              </Text>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed" fw={500}>
                  Total Hours
                </Text>
                <IconClock size={20} color="blue" />
              </Group>
              <Text size="xl" fw={700}>
                {selectedClient.totalHours.toFixed(1)}h
              </Text>
              <Text size="xs" c="dimmed" mt="xs">
                Avg: {selectedClient.averageTaskTime.toFixed(1)}h per task
              </Text>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed" fw={500}>
                  Tasks Completed
                </Text>
                <IconChecklist size={20} color="violet" />
              </Group>
              <Text size="xl" fw={700}>
                {selectedClient.tasksCompleted}
              </Text>
              <Text size="xs" c="dimmed" mt="xs">
                {selectedClient.tasksInProgress} in progress
              </Text>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed" fw={500}>
                  Profitability
                </Text>
                <IconTrendingUp size={20} color="orange" />
              </Group>
              <Text size="xl" fw={700}>
                {selectedClient.profitability.toFixed(1)}%
              </Text>
              <Progress 
                value={Math.max(0, selectedClient.profitability)} 
                color={selectedClient.profitability > 30 ? 'green' : selectedClient.profitability > 15 ? 'yellow' : 'red'}
                size="sm"
                mt="xs"
              />
            </Card>
          </Grid.Col>
        </Grid>

        {/* Recent Time Entries */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Text size="lg" fw={600} mb="md">
            Recent Time Entries
          </Text>
          
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Date</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Hours</Table.Th>
                <Table.Th>Rate</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {selectedClient.timeEntries.map((entry) => (
                <Table.Tr key={entry.id}>
                  <Table.Td>
                    <Text size="sm">{formatDate(entry.date)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" lineClamp={1}>
                      {entry.description}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{entry.hours}h</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {entry.hourlyRate ? `$${entry.hourlyRate}` : '-'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {entry.hourlyRate ? `$${(entry.hours * entry.hourlyRate).toFixed(2)}` : '-'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      size="sm" 
                      variant="light"
                      color={
                        entry.status === 'approved' ? 'green' :
                        entry.status === 'submitted' ? 'blue' :
                        entry.status === 'rejected' ? 'red' : 'gray'
                      }
                    >
                      {entry.status}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>

        {/* Recent Tasks */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Text size="lg" fw={600} mb="md">
            Recent Tasks
          </Text>
          
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Task</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Due Date</Table.Th>
                <Table.Th>Hours</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {selectedClient.recentTasks.map((task) => (
                <Table.Tr key={task.id}>
                  <Table.Td>
                    <Text size="sm" fw={500} lineClamp={1}>
                      {task.title}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="light">
                      {task.type.replace('_', ' ')}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      size="sm" 
                      variant="light"
                      color={
                        task.status === 'completed' ? 'green' :
                        task.status === 'in_progress' ? 'blue' :
                        task.status === 'pending_client' ? 'yellow' : 'gray'
                      }
                    >
                      {task.status.replace('_', ' ')}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{formatDate(task.dueDate)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {task.actualHours}h / {task.estimatedHours}h
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      {/* Filters and Search */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Client Reports Overview
          </Text>
          <Button leftSection={<IconDownload size={16} />} variant="light">
            Export All
          </Button>
        </Group>
        
        <Group>
          <TextInput
            placeholder="Search clients..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.currentTarget.value)}
            w={300}
          />
          <Select
            placeholder="Sort by"
            data={[
              { value: 'revenue', label: 'Revenue (High to Low)' },
              { value: 'hours', label: 'Hours (High to Low)' },
              { value: 'profitability', label: 'Profitability (High to Low)' },
              { value: 'name', label: 'Name (A to Z)' },
            ]}
            value={sortBy}
            onChange={(value) => setSortBy(value || 'revenue')}
            w={200}
          />
        </Group>
      </Card>

      {/* Client Reports Table */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Client</Table.Th>
              <Table.Th>Total Revenue</Table.Th>
              <Table.Th>Total Hours</Table.Th>
              <Table.Th>Tasks</Table.Th>
              <Table.Th>Profitability</Table.Th>
              <Table.Th>Last Activity</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {paginatedReports.map((report) => (
              <Table.Tr key={report.client.id}>
                <Table.Td>
                  <div>
                    <Text fw={500}>{report.client.name}</Text>
                    <Text size="xs" c="dimmed">
                      {report.company?.name}
                    </Text>
                  </div>
                </Table.Td>
                <Table.Td>
                  <Text fw={500} c="green">
                    ${report.totalRevenue.toLocaleString()}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {report.billableHours}h billable
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text>{report.totalHours.toFixed(1)}h</Text>
                  <Text size="xs" c="dimmed">
                    Avg: {report.averageTaskTime.toFixed(1)}h
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Badge size="sm" variant="light" color="green">
                      {report.tasksCompleted} done
                    </Badge>
                    <Badge size="sm" variant="light" color="blue">
                      {report.tasksInProgress} active
                    </Badge>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Text size="sm" fw={500}>
                      {report.profitability.toFixed(1)}%
                    </Text>
                    <Progress 
                      value={Math.max(0, report.profitability)} 
                      color={report.profitability > 30 ? 'green' : report.profitability > 15 ? 'yellow' : 'red'}
                      size="xs"
                      w={40}
                    />
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{formatDate(report.lastActivity)}</Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon 
                      variant="light" 
                      size="sm"
                      onClick={() => setSelectedClient(report)}
                    >
                      <IconEye size={16} />
                    </ActionIcon>
                    <ActionIcon variant="light" size="sm" color="green">
                      <IconDownload size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={totalPages}
              size="sm"
            />
          </Group>
        )}
      </Card>
    </Stack>
  );
}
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
  Progress,
  Select,
  Button,
  Loader,
  Center,
  SimpleGrid,
  RingProgress,
  ActionIcon
} from '@mantine/core';
import {
  IconCurrencyDollar,
  IconTrendingUp,
  IconTrendingDown,
  IconChartPie,
  IconReceipt,
  IconDownload,
  IconCalendar,
  IconTarget
} from '@tabler/icons-react';
import { MockAPI } from '@/lib/mock-api';
import { formatDate } from '@/lib/utils/date';
import { Client, Company, TimeEntry, Project } from '@/lib/sample-data/types';

interface FinancialData {
  totalRevenue: number;
  billableHours: number;
  averageHourlyRate: number;
  profitMargin: number;
  revenueGrowth: number;
  outstandingInvoices: number;
  collectionRate: number;
  revenueByClient: Array<{
    clientId: string;
    clientName: string;
    revenue: number;
    hours: number;
    profitability: number;
  }>;
  revenueByService: Array<{
    serviceType: string;
    revenue: number;
    hours: number;
    averageRate: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
    hours: number;
  }>;
  invoiceStatus: Array<{
    status: string;
    count: number;
    amount: number;
  }>;
}

interface FinancialReportsProps {
  dateRange: string;
}

export function FinancialReports({ dateRange }: FinancialReportsProps) {
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewType, setViewType] = useState<'overview' | 'clients' | 'services' | 'trends'>('overview');

  useEffect(() => {
    const loadFinancialData = async () => {
      setLoading(true);
      try {
        const clients = await MockAPI.getClients();
        const companies = await MockAPI.getCompanies();
        const timeEntries = await MockAPI.getTimeEntries();
        const projects = await MockAPI.getProjects();

        // Calculate financial metrics
        const billableEntries = timeEntries.filter(entry => entry.billable && entry.hourlyRate);
        const totalRevenue = billableEntries.reduce((sum, entry) => 
          sum + (entry.hours * (entry.hourlyRate || 0)), 0
        );
        const billableHours = billableEntries.reduce((sum, entry) => sum + entry.hours, 0);
        const averageHourlyRate = billableHours > 0 ? totalRevenue / billableHours : 0;

        // Mock additional financial data
        const mockFinancialData: FinancialData = {
          totalRevenue,
          billableHours,
          averageHourlyRate,
          profitMargin: 35.2,
          revenueGrowth: 12.8,
          outstandingInvoices: 24500,
          collectionRate: 94.5,
          revenueByClient: clients.slice(0, 10).map(client => {
            const clientEntries = billableEntries.filter(entry => {
              const clientCompanies = companies.filter(c => c.clientId === client.id);
              return clientCompanies.some(company => 
                timeEntries.some(te => te.taskId && company.id)
              );
            });
            const clientRevenue = clientEntries.reduce((sum, entry) => 
              sum + (entry.hours * (entry.hourlyRate || 0)), 0
            );
            const clientHours = clientEntries.reduce((sum, entry) => sum + entry.hours, 0);
            const profitability = clientRevenue > 0 ? 
              ((clientRevenue - (clientHours * 75)) / clientRevenue) * 100 : 0;

            return {
              clientId: client.id,
              clientName: client.name,
              revenue: clientRevenue,
              hours: clientHours,
              profitability,
            };
          }).sort((a, b) => b.revenue - a.revenue),
          revenueByService: [
            { serviceType: 'Monthly Bookkeeping', revenue: 45200, hours: 320, averageRate: 141.25 },
            { serviceType: 'Tax Preparation', revenue: 28500, hours: 190, averageRate: 150.00 },
            { serviceType: 'Payroll Processing', revenue: 18750, hours: 125, averageRate: 150.00 },
            { serviceType: 'Financial Reporting', revenue: 15600, hours: 104, averageRate: 150.00 },
            { serviceType: 'Cleanup Projects', revenue: 12300, hours: 82, averageRate: 150.00 },
            { serviceType: 'Consulting', revenue: 9800, hours: 49, averageRate: 200.00 },
          ],
          monthlyTrends: [
            { month: 'Jan', revenue: 78500, expenses: 52000, profit: 26500, hours: 520 },
            { month: 'Feb', revenue: 72300, expenses: 48200, profit: 24100, hours: 485 },
            { month: 'Mar', revenue: 84200, expenses: 55800, profit: 28400, hours: 560 },
            { month: 'Apr', revenue: 87450, expenses: 58100, profit: 29350, hours: 580 },
            { month: 'May', revenue: 91200, expenses: 60500, profit: 30700, hours: 605 },
            { month: 'Jun', revenue: 89800, expenses: 59600, profit: 30200, hours: 595 },
          ],
          invoiceStatus: [
            { status: 'paid', count: 45, amount: 67500 },
            { status: 'sent', count: 12, amount: 18200 },
            { status: 'overdue', count: 5, amount: 7800 },
            { status: 'draft', count: 8, amount: 12100 },
          ],
        };

        setFinancialData(mockFinancialData);
      } catch (error) {
        console.error('Failed to load financial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFinancialData();
  }, [dateRange]);

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!financialData) {
    return (
      <Center h={400}>
        <Text c="dimmed">Failed to load financial data</Text>
      </Center>
    );
  }

  const getTrendIcon = (value: number) => {
    if (value > 0) return <IconTrendingUp size={16} color="green" />;
    if (value < 0) return <IconTrendingDown size={16} color="red" />;
    return null;
  };

  const renderOverview = () => (
    <Stack gap="xl">
      {/* Key Financial Metrics */}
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
              ${financialData.totalRevenue.toLocaleString()}
            </Text>
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                {financialData.billableHours.toFixed(0)}h billable
              </Text>
              <Group gap={4}>
                {getTrendIcon(financialData.revenueGrowth)}
                <Text size="xs" c="green">
                  +{financialData.revenueGrowth}%
                </Text>
              </Group>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Avg Hourly Rate
              </Text>
              <IconTarget size={20} color="blue" />
            </Group>
            <Text size="xl" fw={700}>
              ${financialData.averageHourlyRate.toFixed(0)}
            </Text>
            <Progress value={75} color="blue" size="sm" mt="xs" />
            <Text size="xs" c="dimmed" mt="xs">
              Target: $150/hour
            </Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Profit Margin
              </Text>
              <IconChartPie size={20} color="violet" />
            </Group>
            <Text size="xl" fw={700}>
              {financialData.profitMargin}%
            </Text>
            <Progress value={financialData.profitMargin} color="violet" size="sm" mt="xs" />
            <Text size="xs" c="dimmed" mt="xs">
              Industry avg: 30%
            </Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Collection Rate
              </Text>
              <IconReceipt size={20} color="orange" />
            </Group>
            <Text size="xl" fw={700}>
              {financialData.collectionRate}%
            </Text>
            <Progress value={financialData.collectionRate} color="orange" size="sm" mt="xs" />
            <Text size="xs" c="dimmed" mt="xs">
              ${financialData.outstandingInvoices.toLocaleString()} outstanding
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Invoice Status Overview */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
            <Text size="lg" fw={600} mb="md">
              Monthly Revenue Trends
            </Text>
            
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Month</Table.Th>
                  <Table.Th>Revenue</Table.Th>
                  <Table.Th>Expenses</Table.Th>
                  <Table.Th>Profit</Table.Th>
                  <Table.Th>Hours</Table.Th>
                  <Table.Th>Margin</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {financialData.monthlyTrends.map((trend) => {
                  const margin = (trend.profit / trend.revenue) * 100;
                  return (
                    <Table.Tr key={trend.month}>
                      <Table.Td>
                        <Text fw={500}>{trend.month}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text c="green" fw={500}>
                          ${trend.revenue.toLocaleString()}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text c="red">
                          ${trend.expenses.toLocaleString()}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text fw={500}>
                          ${trend.profit.toLocaleString()}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text>{trend.hours}h</Text>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Progress 
                            value={margin} 
                            color={margin >= 30 ? 'green' : margin >= 20 ? 'yellow' : 'red'}
                            size="sm" 
                            w={60}
                          />
                          <Text size="sm">{margin.toFixed(1)}%</Text>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
            <Text size="lg" fw={600} mb="md">
              Invoice Status
            </Text>
            
            <Stack gap="md">
              {financialData.invoiceStatus.map((status) => {
                const getStatusColor = (status: string) => {
                  switch (status) {
                    case 'paid': return 'green';
                    case 'sent': return 'blue';
                    case 'overdue': return 'red';
                    case 'draft': return 'gray';
                    default: return 'gray';
                  }
                };

                return (
                  <div key={status.status}>
                    <Group justify="space-between" mb="xs">
                      <Badge 
                        variant="light" 
                        color={getStatusColor(status.status)}
                        tt="capitalize"
                      >
                        {status.status}
                      </Badge>
                      <Text size="sm" fw={500}>
                        ${status.amount.toLocaleString()}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">
                        {status.count} invoices
                      </Text>
                      <Text size="xs" c="dimmed">
                        Avg: ${(status.amount / status.count).toLocaleString()}
                      </Text>
                    </Group>
                  </div>
                );
              })}
            </Stack>

            <Center mt="xl">
              <RingProgress
                size={120}
                thickness={12}
                sections={financialData.invoiceStatus.map(status => ({
                  value: (status.amount / financialData.invoiceStatus.reduce((sum, s) => sum + s.amount, 0)) * 100,
                  color: status.status === 'paid' ? 'green' : 
                         status.status === 'sent' ? 'blue' :
                         status.status === 'overdue' ? 'red' : 'gray'
                }))}
                label={
                  <Text size="xs" ta="center" fw={700}>
                    Invoice
                    <br />
                    Status
                  </Text>
                }
              />
            </Center>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );

  const renderClientRevenue = () => (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={600}>
          Revenue by Client
        </Text>
        <Button leftSection={<IconDownload size={16} />} variant="light" size="sm">
          Export
        </Button>
      </Group>
      
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Client</Table.Th>
            <Table.Th>Revenue</Table.Th>
            <Table.Th>Hours</Table.Th>
            <Table.Th>Avg Rate</Table.Th>
            <Table.Th>Profitability</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {financialData.revenueByClient.map((client) => (
            <Table.Tr key={client.clientId}>
              <Table.Td>
                <Text fw={500}>{client.clientName}</Text>
              </Table.Td>
              <Table.Td>
                <Text c="green" fw={500}>
                  ${client.revenue.toLocaleString()}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text>{client.hours.toFixed(1)}h</Text>
              </Table.Td>
              <Table.Td>
                <Text>
                  ${client.hours > 0 ? (client.revenue / client.hours).toFixed(0) : '0'}
                </Text>
              </Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <Progress 
                    value={Math.max(0, client.profitability)} 
                    color={client.profitability > 30 ? 'green' : client.profitability > 15 ? 'yellow' : 'red'}
                    size="sm" 
                    w={60}
                  />
                  <Text size="sm">{client.profitability.toFixed(1)}%</Text>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  );

  const renderServiceRevenue = () => (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={600}>
          Revenue by Service Type
        </Text>
        <Button leftSection={<IconDownload size={16} />} variant="light" size="sm">
          Export
        </Button>
      </Group>
      
      <SimpleGrid cols={{ base: 1, md: 2 }}>
        {financialData.revenueByService.map((service) => (
          <div key={service.serviceType} className="p-4 bg-gray-50 rounded-lg">
            <Group justify="space-between" mb="xs">
              <Text fw={500} size="sm">
                {service.serviceType}
              </Text>
              <Text c="green" fw={700}>
                ${service.revenue.toLocaleString()}
              </Text>
            </Group>
            <Group justify="space-between" mb="xs">
              <Text size="xs" c="dimmed">
                {service.hours}h @ ${service.averageRate}/hr
              </Text>
              <Text size="xs" c="dimmed">
                {((service.revenue / financialData.totalRevenue) * 100).toFixed(1)}% of total
              </Text>
            </Group>
            <Progress 
              value={(service.revenue / financialData.totalRevenue) * 100}
              color="blue"
              size="sm"
            />
          </div>
        ))}
      </SimpleGrid>
    </Card>
  );

  return (
    <Stack gap="xl">
      {/* Controls */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between">
          <Text size="lg" fw={600}>
            Financial Reports & Analytics
          </Text>
          <Group>
            <Select
              placeholder="View type"
              data={[
                { value: 'overview', label: 'Financial Overview' },
                { value: 'clients', label: 'Client Revenue' },
                { value: 'services', label: 'Service Revenue' },
                { value: 'trends', label: 'Trends & Forecasting' },
              ]}
              value={viewType}
              onChange={(value) => setViewType((value as 'overview' | 'clients' | 'services' | 'trends') || 'overview')}
              w={200}
            />
            <Button leftSection={<IconDownload size={16} />} variant="light">
              Export Report
            </Button>
          </Group>
        </Group>
      </Card>

      {/* Content based on view type */}
      {viewType === 'overview' && renderOverview()}
      {viewType === 'clients' && renderClientRevenue()}
      {viewType === 'services' && renderServiceRevenue()}
      {viewType === 'trends' && (
        <Stack gap="xl">
          {renderOverview()}
          <Text size="lg" fw={600} ta="center" c="dimmed">
            Advanced trend analysis and forecasting features coming soon
          </Text>
        </Stack>
      )}
    </Stack>
  );
}
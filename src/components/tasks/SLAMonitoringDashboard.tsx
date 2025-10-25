'use client';

import { useState } from 'react';
import {
  Modal,
  Stack,
  Text,
  Button,
  Group,
  Card,
  Badge,
  Progress,
  Table,
  ScrollArea,
  Grid,
  Select,
  Alert,
  ActionIcon,
  Menu,
  Tooltip,
  RingProgress,
  Center
} from '@mantine/core';
import { 
  IconAlertTriangle,
  IconClock,
  IconTrendingUp,
  IconTrendingDown,
  IconDots,
  IconEye,
  IconBell,
  IconSettings,
  IconChartBar
} from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface SLADefinition {
  id: string;
  name: string;
  taskType: Task['type'] | 'all';
  responseTimeHours: number;
  resolutionTimeHours: number;
  escalationRules: EscalationRule[];
  isActive: boolean;
}

interface EscalationRule {
  triggerHours: number;
  action: 'notify_manager' | 'reassign' | 'priority_boost';
  target?: string;
}

interface SLABreach {
  id: string;
  taskId: string;
  taskTitle: string;
  slaId: string;
  slaName: string;
  breachType: 'response_time' | 'resolution_time';
  breachTime: Date;
  hoursOverdue: number;
  assignedUserId: string;
  companyId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'acknowledged' | 'resolved';
}

interface SLAMetrics {
  totalTasks: number;
  onTime: number;
  breached: number;
  atRisk: number;
  averageResponseTime: number;
  averageResolutionTime: number;
  complianceRate: number;
}

interface SLAMonitoringDashboardProps {
  opened: boolean;
  onClose: () => void;
  tasks: Task[];
  users: User[];
  companies: Company[];
}

// Mock SLA definitions
const mockSLADefinitions: SLADefinition[] = [
  {
    id: 'sla-1',
    name: 'Standard Bookkeeping SLA',
    taskType: 'bookkeeping',
    responseTimeHours: 4,
    resolutionTimeHours: 48,
    escalationRules: [
      { triggerHours: 2, action: 'notify_manager' },
      { triggerHours: 6, action: 'priority_boost' },
      { triggerHours: 24, action: 'reassign' }
    ],
    isActive: true
  },
  {
    id: 'sla-2',
    name: 'Tax Preparation SLA',
    taskType: 'tax_prep',
    responseTimeHours: 2,
    resolutionTimeHours: 24,
    escalationRules: [
      { triggerHours: 1, action: 'notify_manager' },
      { triggerHours: 4, action: 'priority_boost' },
      { triggerHours: 12, action: 'reassign' }
    ],
    isActive: true
  },
  {
    id: 'sla-3',
    name: 'Payroll Processing SLA',
    taskType: 'payroll',
    responseTimeHours: 1,
    resolutionTimeHours: 8,
    escalationRules: [
      { triggerHours: 0.5, action: 'notify_manager' },
      { triggerHours: 2, action: 'priority_boost' },
      { triggerHours: 4, action: 'reassign' }
    ],
    isActive: true
  }
];

// Mock SLA breaches
const generateMockBreaches = (tasks: Task[], users: User[], companies: Company[]): SLABreach[] => {
  const breaches: SLABreach[] = [];
  
  tasks.slice(0, 15).forEach((task, index) => {
    if (Math.random() > 0.7) { // 30% chance of breach
      const sla = mockSLADefinitions.find(s => s.taskType === task.type || s.taskType === 'all');
      if (!sla) return;

      const hoursOverdue = Math.random() * 48;
      const severity: SLABreach['severity'] = 
        hoursOverdue > 24 ? 'critical' :
        hoursOverdue > 12 ? 'high' :
        hoursOverdue > 6 ? 'medium' : 'low';

      breaches.push({
        id: `breach-${index}`,
        taskId: task.id,
        taskTitle: task.title,
        slaId: sla.id,
        slaName: sla.name,
        breachType: Math.random() > 0.5 ? 'response_time' : 'resolution_time',
        breachTime: new Date(Date.now() - hoursOverdue * 60 * 60 * 1000),
        hoursOverdue,
        assignedUserId: task.assignedUserId,
        companyId: task.companyId,
        severity,
        status: Math.random() > 0.3 ? 'active' : 'acknowledged'
      });
    }
  });

  return breaches;
};

export function SLAMonitoringDashboard({ opened, onClose, tasks, users, companies }: SLAMonitoringDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('week');
  const [selectedSLA, setSelectedSLA] = useState<string>('all');
  
  const breaches = generateMockBreaches(tasks, users, companies);
  
  // Calculate metrics
  const metrics: SLAMetrics = {
    totalTasks: tasks.length,
    onTime: tasks.length - breaches.length,
    breached: breaches.filter(b => b.status === 'active').length,
    atRisk: Math.floor(tasks.length * 0.15), // Mock at-risk tasks
    averageResponseTime: 3.2,
    averageResolutionTime: 28.5,
    complianceRate: ((tasks.length - breaches.length) / tasks.length) * 100
  };

  const getSeverityColor = (severity: SLABreach['severity']) => {
    switch (severity) {
      case 'critical': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'blue';
    }
  };

  const getStatusColor = (status: SLABreach['status']) => {
    switch (status) {
      case 'active': return 'red';
      case 'acknowledged': return 'orange';
      case 'resolved': return 'green';
    }
  };

  const handleAcknowledgeBreach = (breachId: string) => {
    // TODO: Implement breach acknowledgment
    console.log('Acknowledge breach:', breachId);
  };

  const handleResolveBreach = (breachId: string) => {
    // TODO: Implement breach resolution
    console.log('Resolve breach:', breachId);
  };

  const handleEscalateBreach = (breachId: string) => {
    // TODO: Implement breach escalation
    console.log('Escalate breach:', breachId);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="SLA Monitoring Dashboard"
      size="xl"
      centered
    >
      <Stack>
        {/* Controls */}
        <Group justify="space-between">
          <Group>
            <Select
              placeholder="Time Period"
              data={[
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' }
              ]}
              value={selectedPeriod}
              onChange={(value) => setSelectedPeriod(value as any)}
              style={{ width: '150px' }}
            />

            <Select
              placeholder="SLA Type"
              data={[
                { value: 'all', label: 'All SLAs' },
                ...mockSLADefinitions.map(sla => ({
                  value: sla.id,
                  label: sla.name
                }))
              ]}
              value={selectedSLA}
              onChange={(value) => setSelectedSLA(value || 'all')}
              style={{ width: '200px' }}
            />
          </Group>

          <Button leftSection={<IconSettings size={16} />} variant="light">
            Configure SLAs
          </Button>
        </Group>

        {/* Key Metrics */}
        <Grid>
          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconChartBar size={16} />
                  <Text size="sm" fw={500}>Compliance Rate</Text>
                </Group>
                <Center>
                  <RingProgress
                    size={80}
                    thickness={8}
                    sections={[
                      { value: metrics.complianceRate, color: metrics.complianceRate > 95 ? 'green' : metrics.complianceRate > 85 ? 'orange' : 'red' }
                    ]}
                    label={
                      <Text size="xs" ta="center" fw={700}>
                        {metrics.complianceRate.toFixed(1)}%
                      </Text>
                    }
                  />
                </Center>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconAlertTriangle size={16} />
                  <Text size="sm" fw={500}>Active Breaches</Text>
                </Group>
                <Text size="xl" fw={700} c={metrics.breached > 0 ? 'red' : 'green'}>
                  {metrics.breached}
                </Text>
                <Text size="xs" c="dimmed">
                  {metrics.atRisk} at risk
                </Text>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconClock size={16} />
                  <Text size="sm" fw={500}>Avg Response Time</Text>
                </Group>
                <Text size="xl" fw={700}>
                  {metrics.averageResponseTime}h
                </Text>
                <Group gap="xs">
                  <IconTrendingDown size={12} color="green" />
                  <Text size="xs" c="green">-15% vs last week</Text>
                </Group>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconClock size={16} />
                  <Text size="sm" fw={500}>Avg Resolution Time</Text>
                </Group>
                <Text size="xl" fw={700}>
                  {metrics.averageResolutionTime}h
                </Text>
                <Group gap="xs">
                  <IconTrendingUp size={12} color="red" />
                  <Text size="xs" c="red">+8% vs last week</Text>
                </Group>
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>

        {/* Critical Alerts */}
        {breaches.filter(b => b.severity === 'critical' && b.status === 'active').length > 0 && (
          <Alert icon={<IconAlertTriangle size={16} />} color="red">
            <Text size="sm">
              <strong>Critical SLA Breaches:</strong> {breaches.filter(b => b.severity === 'critical' && b.status === 'active').length} critical breach(es) require immediate attention.
            </Text>
          </Alert>
        )}

        {/* SLA Performance by Type */}
        <Card p="md" withBorder>
          <Text size="lg" fw={600} mb="md">SLA Performance by Type</Text>
          <Grid>
            {mockSLADefinitions.map(sla => {
              const slaBreaches = breaches.filter(b => b.slaId === sla.id);
              const slaCompliance = slaBreaches.length > 0 ? 
                ((10 - slaBreaches.length) / 10) * 100 : 100; // Mock calculation

              return (
                <Grid.Col key={sla.id} span={4}>
                  <Card p="sm" withBorder>
                    <Stack gap="xs">
                      <Text size="sm" fw={500}>{sla.name}</Text>
                      <Progress
                        value={slaCompliance}
                        color={slaCompliance > 95 ? 'green' : slaCompliance > 85 ? 'orange' : 'red'}
                        size="sm"
                      />
                      <Group justify="space-between">
                        <Text size="xs" c="dimmed">
                          {slaCompliance.toFixed(1)}% compliance
                        </Text>
                        <Text size="xs" c="dimmed">
                          {slaBreaches.length} breaches
                        </Text>
                      </Group>
                    </Stack>
                  </Card>
                </Grid.Col>
              );
            })}
          </Grid>
        </Card>

        {/* Active Breaches Table */}
        <Card p="md" withBorder>
          <Group justify="space-between" mb="md">
            <Text size="lg" fw={600}>Active SLA Breaches</Text>
            <Badge color="red">{breaches.filter(b => b.status === 'active').length} active</Badge>
          </Group>

          <ScrollArea h={300}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Task</Table.Th>
                  <Table.Th>SLA</Table.Th>
                  <Table.Th>Breach Type</Table.Th>
                  <Table.Th>Severity</Table.Th>
                  <Table.Th>Hours Overdue</Table.Th>
                  <Table.Th>Assignee</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {breaches.map(breach => {
                  const assignee = users.find(u => u.id === breach.assignedUserId);
                  const company = companies.find(c => c.id === breach.companyId);

                  return (
                    <Table.Tr key={breach.id}>
                      <Table.Td>
                        <div>
                          <Text size="sm" fw={500} lineClamp={1}>
                            {breach.taskTitle}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {company?.name}
                          </Text>
                        </div>
                      </Table.Td>

                      <Table.Td>
                        <Text size="sm">{breach.slaName}</Text>
                      </Table.Td>

                      <Table.Td>
                        <Badge variant="light">
                          {breach.breachType.replace('_', ' ')}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Badge color={getSeverityColor(breach.severity)}>
                          {breach.severity}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Text size="sm" c="red" fw={500}>
                          {breach.hoursOverdue.toFixed(1)}h
                        </Text>
                      </Table.Td>

                      <Table.Td>
                        <Text size="sm">
                          {assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Unassigned'}
                        </Text>
                      </Table.Td>

                      <Table.Td>
                        <Badge color={getStatusColor(breach.status)} variant="light">
                          {breach.status}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Menu>
                          <Menu.Target>
                            <ActionIcon variant="subtle" color="gray">
                              <IconDots size={16} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              leftSection={<IconEye size={14} />}
                              onClick={() => console.log('View task:', breach.taskId)}
                            >
                              View Task
                            </Menu.Item>
                            {breach.status === 'active' && (
                              <Menu.Item
                                leftSection={<IconBell size={14} />}
                                onClick={() => handleAcknowledgeBreach(breach.id)}
                              >
                                Acknowledge
                              </Menu.Item>
                            )}
                            <Menu.Item
                              leftSection={<IconTrendingUp size={14} />}
                              onClick={() => handleEscalateBreach(breach.id)}
                            >
                              Escalate
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>

            {breaches.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <Text c="dimmed">No SLA breaches found</Text>
              </div>
            )}
          </ScrollArea>
        </Card>

        {/* SLA Definitions Summary */}
        <Card p="md" withBorder>
          <Text size="lg" fw={600} mb="md">Active SLA Definitions</Text>
          <Grid>
            {mockSLADefinitions.map(sla => (
              <Grid.Col key={sla.id} span={4}>
                <Card p="sm" withBorder>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" fw={500}>{sla.name}</Text>
                      <Badge variant="light">
                        {sla.taskType === 'all' ? 'All Types' : sla.taskType.replace('_', ' ')}
                      </Badge>
                    </Group>
                    <Text size="xs" c="dimmed">
                      Response: {sla.responseTimeHours}h | Resolution: {sla.resolutionTimeHours}h
                    </Text>
                    <Text size="xs" c="dimmed">
                      {sla.escalationRules.length} escalation rule(s)
                    </Text>
                  </Stack>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        </Card>
      </Stack>
    </Modal>
  );
}
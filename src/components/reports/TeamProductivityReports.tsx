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
  Loader,
  Center,
  RingProgress,
  SimpleGrid,
  ActionIcon
} from '@mantine/core';
import {
  IconUser,
  IconClock,
  IconTrendingUp,
  IconTrendingDown,
  IconAlertTriangle,
  IconTarget,
  IconChartBar
} from '@tabler/icons-react';
import { MockAPI } from '@/lib/mock-api';
import { formatDate } from '@/lib/utils/date';
import { User, Task, TimeEntry, BurnoutMetric, CapacityEntry } from '@/lib/sample-data/types';

interface TeamMemberReport {
  user: User;
  totalHours: number;
  billableHours: number;
  tasksCompleted: number;
  tasksInProgress: number;
  averageTaskTime: number;
  efficiency: number;
  utilizationRate: number;
  burnoutRisk: 'low' | 'medium' | 'high' | 'critical';
  recentTasks: Task[];
  capacityData: CapacityEntry[];
  burnoutMetrics: BurnoutMetric[];
}

interface TeamProductivityReportsProps {
  dateRange: string;
}

export function TeamProductivityReports({ dateRange }: TeamProductivityReportsProps) {
  const [teamReports, setTeamReports] = useState<TeamMemberReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [viewType, setViewType] = useState<'overview' | 'capacity' | 'burnout'>('overview');

  useEffect(() => {
    const loadTeamReports = async () => {
      setLoading(true);
      try {
        const users = await MockAPI.getUsers();
        const tasks = await MockAPI.getTasks();
        const timeEntries = await MockAPI.getTimeEntries();
        const capacityEntries = await MockAPI.getCapacityEntries();
        const burnoutMetrics = await MockAPI.getBurnoutMetrics();

        const reports: TeamMemberReport[] = users
          .filter(user => user.role !== 'client_portal')
          .map(user => {
            const userTasks = tasks.filter(task => task.assignedUserId === user.id);
            const userTimeEntries = timeEntries.filter(entry => entry.userId === user.id);
            const userCapacity = capacityEntries.filter(entry => entry.userId === user.id);
            const userBurnout = burnoutMetrics.filter(metric => metric.userId === user.id);

            const totalHours = userTimeEntries.reduce((sum, entry) => sum + entry.hours, 0);
            const billableHours = userTimeEntries
              .filter(entry => entry.billable)
              .reduce((sum, entry) => sum + entry.hours, 0);

            const completedTasks = userTasks.filter(task => task.status === 'completed');
            const inProgressTasks = userTasks.filter(task => task.status === 'in_progress');

            const averageTaskTime = completedTasks.length > 0
              ? completedTasks.reduce((sum, task) => sum + task.actualHours, 0) / completedTasks.length
              : 0;

            // Calculate efficiency (completed tasks vs estimated time)
            const totalEstimated = completedTasks.reduce((sum, task) => sum + task.estimatedHours, 0);
            const totalActual = completedTasks.reduce((sum, task) => sum + task.actualHours, 0);
            const efficiency = totalEstimated > 0 ? Math.min(100, (totalEstimated / totalActual) * 100) : 0;

            // Calculate utilization rate
            const availableHours = userCapacity.reduce((sum, entry) => sum + entry.availableHours, 0);
            const utilizationRate = availableHours > 0 ? (totalHours / availableHours) * 100 : 0;

            // Determine burnout risk
            const latestBurnout = userBurnout.sort((a, b) => b.weekStartDate.getTime() - a.weekStartDate.getTime())[0];
            const burnoutRisk = latestBurnout?.riskLevel || 'low';

            return {
              user,
              totalHours,
              billableHours,
              tasksCompleted: completedTasks.length,
              tasksInProgress: inProgressTasks.length,
              averageTaskTime,
              efficiency,
              utilizationRate,
              burnoutRisk,
              recentTasks: userTasks.slice(0, 5),
              capacityData: userCapacity,
              burnoutMetrics: userBurnout,
            };
          });

        setTeamReports(reports);
      } catch (error) {
        console.error('Failed to load team reports:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTeamReports();
  }, [dateRange]);

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  const filteredReports = selectedMember === 'all' 
    ? teamReports 
    : teamReports.filter(report => report.user.id === selectedMember);

  const teamAverages = {
    efficiency: teamReports.reduce((sum, report) => sum + report.efficiency, 0) / teamReports.length,
    utilization: teamReports.reduce((sum, report) => sum + report.utilizationRate, 0) / teamReports.length,
    totalHours: teamReports.reduce((sum, report) => sum + report.totalHours, 0),
    completedTasks: teamReports.reduce((sum, report) => sum + report.tasksCompleted, 0),
  };

  const getBurnoutColor = (level: string) => {
    switch (level) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'orange';
      case 'critical': return 'red';
      default: return 'gray';
    }
  };

  const renderOverview = () => (
    <Stack gap="xl">
      {/* Team Summary Cards */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Team Efficiency
              </Text>
              <IconTarget size={20} color="blue" />
            </Group>
            <Text size="xl" fw={700}>
              {teamAverages.efficiency.toFixed(1)}%
            </Text>
            <Progress value={teamAverages.efficiency} color="blue" size="sm" mt="xs" />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Team Utilization
              </Text>
              <IconChartBar size={20} color="green" />
            </Group>
            <Text size="xl" fw={700}>
              {teamAverages.utilization.toFixed(1)}%
            </Text>
            <Progress value={teamAverages.utilization} color="green" size="sm" mt="xs" />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Total Hours
              </Text>
              <IconClock size={20} color="orange" />
            </Group>
            <Text size="xl" fw={700}>
              {teamAverages.totalHours.toFixed(0)}h
            </Text>
            <Text size="xs" c="dimmed" mt="xs">
              Across all team members
            </Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Tasks Completed
              </Text>
              <IconTrendingUp size={20} color="violet" />
            </Group>
            <Text size="xl" fw={700}>
              {teamAverages.completedTasks}
            </Text>
            <Text size="xs" c="dimmed" mt="xs">
              Team total
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Team Member Performance Table */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text size="lg" fw={600} mb="md">
          Team Member Performance
        </Text>
        
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Team Member</Table.Th>
              <Table.Th>Hours</Table.Th>
              <Table.Th>Tasks</Table.Th>
              <Table.Th>Efficiency</Table.Th>
              <Table.Th>Utilization</Table.Th>
              <Table.Th>Burnout Risk</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredReports.map((report) => (
              <Table.Tr key={report.user.id}>
                <Table.Td>
                  <Group gap="sm">
                    <div>
                      <Text fw={500}>
                        {report.user.firstName} {report.user.lastName}
                      </Text>
                      <Text size="xs" c="dimmed" tt="capitalize">
                        {report.user.role.replace('_', ' ')}
                      </Text>
                    </div>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <div>
                    <Text fw={500}>{report.totalHours.toFixed(1)}h</Text>
                    <Text size="xs" c="dimmed">
                      {report.billableHours.toFixed(1)}h billable
                    </Text>
                  </div>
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
                    <Progress 
                      value={report.efficiency} 
                      color={report.efficiency >= 90 ? 'green' : report.efficiency >= 80 ? 'yellow' : 'red'}
                      size="sm" 
                      w={60}
                    />
                    <Text size="sm">{report.efficiency.toFixed(1)}%</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Progress 
                      value={report.utilizationRate} 
                      color={report.utilizationRate >= 80 ? 'green' : report.utilizationRate >= 60 ? 'yellow' : 'red'}
                      size="sm" 
                      w={60}
                    />
                    <Text size="sm">{report.utilizationRate.toFixed(1)}%</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Badge 
                    size="sm" 
                    variant="light" 
                    color={getBurnoutColor(report.burnoutRisk)}
                    tt="capitalize"
                  >
                    {report.burnoutRisk}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );

  const renderCapacityView = () => (
    <Stack gap="xl">
      <Text size="lg" fw={600}>
        Team Capacity Analysis
      </Text>
      
      <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }}>
        {filteredReports.map((report) => (
          <Card key={report.user.id} shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Text fw={500}>
                  {report.user.firstName} {report.user.lastName}
                </Text>
                <Text size="xs" c="dimmed" tt="capitalize">
                  {report.user.role.replace('_', ' ')}
                </Text>
              </div>
              <RingProgress
                size={60}
                thickness={6}
                sections={[
                  { value: report.utilizationRate, color: report.utilizationRate >= 80 ? 'green' : 'blue' }
                ]}
                label={
                  <Text size="xs" ta="center" fw={700}>
                    {report.utilizationRate.toFixed(0)}%
                  </Text>
                }
              />
            </Group>
            
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Total Hours</Text>
                <Text size="sm" fw={500}>{report.totalHours.toFixed(1)}h</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Billable Hours</Text>
                <Text size="sm" fw={500}>{report.billableHours.toFixed(1)}h</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Avg Task Time</Text>
                <Text size="sm" fw={500}>{report.averageTaskTime.toFixed(1)}h</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Efficiency</Text>
                <Text size="sm" fw={500}>{report.efficiency.toFixed(1)}%</Text>
              </Group>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );

  const renderBurnoutView = () => (
    <Stack gap="xl">
      <Text size="lg" fw={600}>
        Burnout Risk Analysis
      </Text>
      
      <SimpleGrid cols={{ base: 1, md: 2 }}>
        {filteredReports.map((report) => (
          <Card key={report.user.id} shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Text fw={500}>
                  {report.user.firstName} {report.user.lastName}
                </Text>
                <Text size="xs" c="dimmed" tt="capitalize">
                  {report.user.role.replace('_', ' ')}
                </Text>
              </div>
              <Group gap="xs">
                <IconAlertTriangle 
                  size={20} 
                  color={getBurnoutColor(report.burnoutRisk)} 
                />
                <Badge 
                  variant="light" 
                  color={getBurnoutColor(report.burnoutRisk)}
                  tt="capitalize"
                >
                  {report.burnoutRisk} Risk
                </Badge>
              </Group>
            </Group>
            
            <Stack gap="sm">
              <div>
                <Group justify="space-between" mb="xs">
                  <Text size="sm" c="dimmed">Weekly Hours</Text>
                  <Text size="sm" fw={500}>
                    {report.burnoutMetrics[0]?.totalHours || 0}h
                  </Text>
                </Group>
                <Progress 
                  value={Math.min(100, ((report.burnoutMetrics[0]?.totalHours || 0) / 40) * 100)}
                  color={
                    (report.burnoutMetrics[0]?.totalHours || 0) > 50 ? 'red' :
                    (report.burnoutMetrics[0]?.totalHours || 0) > 45 ? 'orange' : 'green'
                  }
                  size="sm"
                />
              </div>
              
              <div>
                <Group justify="space-between" mb="xs">
                  <Text size="sm" c="dimmed">Overtime Hours</Text>
                  <Text size="sm" fw={500}>
                    {report.burnoutMetrics[0]?.overtimeHours || 0}h
                  </Text>
                </Group>
                <Progress 
                  value={Math.min(100, ((report.burnoutMetrics[0]?.overtimeHours || 0) / 10) * 100)}
                  color="orange"
                  size="sm"
                />
              </div>
              
              <div>
                <Group justify="space-between" mb="xs">
                  <Text size="sm" c="dimmed">Consecutive Days</Text>
                  <Text size="sm" fw={500}>
                    {report.burnoutMetrics[0]?.consecutiveDays || 0} days
                  </Text>
                </Group>
                <Progress 
                  value={Math.min(100, ((report.burnoutMetrics[0]?.consecutiveDays || 0) / 7) * 100)}
                  color="red"
                  size="sm"
                />
              </div>
              
              <Group justify="space-between" mt="md">
                <Text size="sm" c="dimmed">Burnout Score</Text>
                <Text size="sm" fw={700} c={getBurnoutColor(report.burnoutRisk)}>
                  {report.burnoutMetrics[0]?.burnoutScore || 0}/100
                </Text>
              </Group>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );

  return (
    <Stack gap="xl">
      {/* Controls */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between">
          <Text size="lg" fw={600}>
            Team Productivity Analysis
          </Text>
          <Group>
            <Select
              placeholder="Select team member"
              data={[
                { value: 'all', label: 'All Team Members' },
                ...teamReports.map(report => ({
                  value: report.user.id,
                  label: `${report.user.firstName} ${report.user.lastName}`
                }))
              ]}
              value={selectedMember}
              onChange={(value) => setSelectedMember(value || 'all')}
              w={200}
            />
            <Select
              placeholder="View type"
              data={[
                { value: 'overview', label: 'Overview' },
                { value: 'capacity', label: 'Capacity Analysis' },
                { value: 'burnout', label: 'Burnout Analysis' },
              ]}
              value={viewType}
              onChange={(value) => setViewType((value as 'overview' | 'capacity' | 'burnout') || 'overview')}
              w={180}
            />
          </Group>
        </Group>
      </Card>

      {/* Content based on view type */}
      {viewType === 'overview' && renderOverview()}
      {viewType === 'capacity' && renderCapacityView()}
      {viewType === 'burnout' && renderBurnoutView()}
    </Stack>
  );
}
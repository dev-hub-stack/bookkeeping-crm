'use client';

import { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  Text,
  Group,
  Stack,
  Progress,
  Badge,
  Table,
  ActionIcon,
  Loader,
  Center,
  RingProgress,
  SimpleGrid
} from '@mantine/core';
import {
  IconTrendingUp,
  IconTrendingDown,
  IconMinus,
  IconTarget,
  IconClock,
  IconUsers,
  IconChecklist,
  IconAlertTriangle
} from '@tabler/icons-react';
import { MockAPI } from '@/lib/mock-api';
import { formatDate } from '@/lib/utils/date';

interface KPIData {
  taskCompletionRate: number;
  averageTaskTime: number;
  clientSatisfactionScore: number;
  teamUtilizationRate: number;
  slaComplianceRate: number;
  revenueGrowth: number;
  activeProjects: number;
  overdueTasksCount: number;
  burnoutRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  topPerformers: Array<{
    id: string;
    name: string;
    completedTasks: number;
    hoursWorked: number;
    efficiency: number;
  }>;
  tasksByPriority: Array<{
    priority: string;
    count: number;
    completed: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    tasksCompleted: number;
    hoursWorked: number;
    revenue: number;
  }>;
}

interface KPIDashboardProps {
  dateRange: string;
}

export function KPIDashboard({ dateRange }: KPIDashboardProps) {
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadKPIData = async () => {
      setLoading(true);
      try {
        // Simulate loading KPI data
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock KPI data - in real implementation, this would come from API
        const mockKPIData: KPIData = {
          taskCompletionRate: 87.5,
          averageTaskTime: 3.2,
          clientSatisfactionScore: 4.6,
          teamUtilizationRate: 82.3,
          slaComplianceRate: 94.1,
          revenueGrowth: 12.8,
          activeProjects: 15,
          overdueTasksCount: 7,
          burnoutRiskLevel: 'medium',
          topPerformers: [
            { id: '1', name: 'Sarah Johnson', completedTasks: 45, hoursWorked: 168, efficiency: 92 },
            { id: '2', name: 'Mike Chen', completedTasks: 38, hoursWorked: 155, efficiency: 89 },
            { id: '3', name: 'Emily Davis', completedTasks: 42, hoursWorked: 172, efficiency: 87 },
          ],
          tasksByPriority: [
            { priority: 'urgent', count: 12, completed: 10 },
            { priority: 'high', count: 28, completed: 24 },
            { priority: 'medium', count: 45, completed: 38 },
            { priority: 'low', count: 23, completed: 20 },
          ],
          monthlyTrends: [
            { month: 'Jan', tasksCompleted: 156, hoursWorked: 1240, revenue: 78500 },
            { month: 'Feb', tasksCompleted: 142, hoursWorked: 1180, revenue: 72300 },
            { month: 'Mar', tasksCompleted: 168, hoursWorked: 1320, revenue: 84200 },
            { month: 'Apr', tasksCompleted: 175, hoursWorked: 1380, revenue: 87450 },
          ],
        };
        
        setKpiData(mockKPIData);
      } catch (error) {
        console.error('Failed to load KPI data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadKPIData();
  }, [dateRange]);

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!kpiData) {
    return (
      <Center h={400}>
        <Text c="dimmed">Failed to load KPI data</Text>
      </Center>
    );
  }

  const getTrendIcon = (value: number) => {
    if (value > 0) return <IconTrendingUp size={16} color="green" />;
    if (value < 0) return <IconTrendingDown size={16} color="red" />;
    return <IconMinus size={16} color="gray" />;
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

  return (
    <Stack gap="xl">
      {/* Key Performance Indicators */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Task Completion Rate
              </Text>
              <IconChecklist size={20} color="blue" />
            </Group>
            <Text size="xl" fw={700} mb="xs">
              {kpiData.taskCompletionRate}%
            </Text>
            <Progress value={kpiData.taskCompletionRate} color="blue" size="sm" />
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                Target: 85%
              </Text>
              <Group gap={4}>
                {getTrendIcon(2.3)}
                <Text size="xs" c="green">
                  +2.3%
                </Text>
              </Group>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Team Utilization
              </Text>
              <IconUsers size={20} color="green" />
            </Group>
            <Text size="xl" fw={700} mb="xs">
              {kpiData.teamUtilizationRate}%
            </Text>
            <Progress value={kpiData.teamUtilizationRate} color="green" size="sm" />
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                Target: 80%
              </Text>
              <Group gap={4}>
                {getTrendIcon(1.8)}
                <Text size="xs" c="green">
                  +1.8%
                </Text>
              </Group>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                SLA Compliance
              </Text>
              <IconTarget size={20} color="violet" />
            </Group>
            <Text size="xl" fw={700} mb="xs">
              {kpiData.slaComplianceRate}%
            </Text>
            <Progress value={kpiData.slaComplianceRate} color="violet" size="sm" />
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                Target: 95%
              </Text>
              <Group gap={4}>
                {getTrendIcon(-0.9)}
                <Text size="xs" c="red">
                  -0.9%
                </Text>
              </Group>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, lg: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>
                Avg Task Time
              </Text>
              <IconClock size={20} color="orange" />
            </Group>
            <Text size="xl" fw={700} mb="xs">
              {kpiData.averageTaskTime}h
            </Text>
            <Progress value={75} color="orange" size="sm" />
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                Target: 3.0h
              </Text>
              <Group gap={4}>
                {getTrendIcon(-0.3)}
                <Text size="xs" c="red">
                  +0.2h
                </Text>
              </Group>
            </Group>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Secondary Metrics */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
            <Text size="lg" fw={600} mb="md">
              Team Performance Overview
            </Text>
            
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Team Member</Table.Th>
                  <Table.Th>Tasks Completed</Table.Th>
                  <Table.Th>Hours Worked</Table.Th>
                  <Table.Th>Efficiency</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {kpiData.topPerformers.map((performer) => (
                  <Table.Tr key={performer.id}>
                    <Table.Td>
                      <Text fw={500}>{performer.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="blue">
                        {performer.completedTasks}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text>{performer.hoursWorked}h</Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Progress 
                          value={performer.efficiency} 
                          color={performer.efficiency >= 90 ? 'green' : performer.efficiency >= 80 ? 'yellow' : 'red'}
                          size="sm" 
                          w={60}
                        />
                        <Text size="sm">{performer.efficiency}%</Text>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="md" h="100%">
            {/* Burnout Risk Monitor */}
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="md">
                <Text size="lg" fw={600}>
                  Burnout Risk
                </Text>
                <IconAlertTriangle size={20} color={getBurnoutColor(kpiData.burnoutRiskLevel)} />
              </Group>
              
              <Center>
                <RingProgress
                  size={120}
                  thickness={12}
                  sections={[
                    { 
                      value: kpiData.burnoutRiskLevel === 'low' ? 25 : 
                             kpiData.burnoutRiskLevel === 'medium' ? 50 :
                             kpiData.burnoutRiskLevel === 'high' ? 75 : 100, 
                      color: getBurnoutColor(kpiData.burnoutRiskLevel) 
                    }
                  ]}
                  label={
                    <Text size="sm" fw={700} ta="center" tt="capitalize">
                      {kpiData.burnoutRiskLevel}
                    </Text>
                  }
                />
              </Center>
              
              <Text size="sm" c="dimmed" ta="center" mt="md">
                Based on overtime hours and workload distribution
              </Text>
            </Card>

            {/* Quick Stats */}
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Text size="lg" fw={600} mb="md">
                Quick Stats
              </Text>
              
              <Stack gap="sm">
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Active Projects</Text>
                  <Badge variant="light" color="blue">
                    {kpiData.activeProjects}
                  </Badge>
                </Group>
                
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Overdue Tasks</Text>
                  <Badge variant="light" color="red">
                    {kpiData.overdueTasksCount}
                  </Badge>
                </Group>
                
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Revenue Growth</Text>
                  <Group gap={4}>
                    {getTrendIcon(kpiData.revenueGrowth)}
                    <Text size="sm" c="green">
                      +{kpiData.revenueGrowth}%
                    </Text>
                  </Group>
                </Group>
                
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Client Satisfaction</Text>
                  <Group gap={4}>
                    <Text size="sm" fw={500}>
                      {kpiData.clientSatisfactionScore}/5.0
                    </Text>
                    <Badge size="xs" variant="light" color="green">
                      Excellent
                    </Badge>
                  </Group>
                </Group>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>

      {/* Task Priority Breakdown */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text size="lg" fw={600} mb="md">
          Task Priority Breakdown
        </Text>
        
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
          {kpiData.tasksByPriority.map((priority) => (
            <div key={priority.priority} className="text-center p-4 bg-gray-50 rounded-lg">
              <Text size="sm" c="dimmed" tt="capitalize" mb="xs">
                {priority.priority} Priority
              </Text>
              <Text size="xl" fw={700} mb="xs">
                {priority.completed}/{priority.count}
              </Text>
              <Progress 
                value={(priority.completed / priority.count) * 100} 
                color={
                  priority.priority === 'urgent' ? 'red' :
                  priority.priority === 'high' ? 'orange' :
                  priority.priority === 'medium' ? 'yellow' : 'gray'
                }
                size="sm"
              />
              <Text size="xs" c="dimmed" mt="xs">
                {Math.round((priority.completed / priority.count) * 100)}% Complete
              </Text>
            </div>
          ))}
        </SimpleGrid>
      </Card>
    </Stack>
  );
}
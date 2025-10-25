'use client';

import { useEffect, useState } from 'react';
import { 
  Grid, 
  Card, 
  Text, 
  Group, 
  Stack, 
  Badge, 
  Table,
  ActionIcon,
  Loader,
  Center
} from '@mantine/core';
import { 
  IconUsers, 
  IconChecklist, 
  IconClock, 
  IconTrendingUp,
  IconCalendar,
  IconMessage
} from '@tabler/icons-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { DailyRoutines } from '@/components/dashboard/DailyRoutines';
import { PriorityTasks } from '@/components/dashboard/PriorityTasks';
import { ParkingLot } from '@/components/dashboard/ParkingLot';
import { ClientOnlyDashboard } from '@/components/dashboard/ClientOnlyDashboard';
import { MockAPI } from '@/lib/mock-api';
import { formatDate } from '@/lib/utils/date';
import { Task, Communication } from '@/lib/sample-data/types';

interface DashboardStats {
  totalClients: number;
  activeTasks: number;
  completedTasksThisMonth: number;
  totalHoursThisMonth: number;
  upcomingDeadlines: Task[];
  recentCommunications: Communication[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [openingCompleted, setOpeningCompleted] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const dashboardStats = await MockAPI.getDashboardStats();
        setStats(dashboardStats);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
    
    // Check if opening routine is completed - only on client side
    const checkOpeningStatus = () => {
      if (typeof window === 'undefined') return;
      
      const saved = localStorage.getItem('dailyRoutineStatus');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const today = new Date().toDateString();
          const savedDate = parsed.openingCompletedAt ? new Date(parsed.openingCompletedAt).toDateString() : null;
          setOpeningCompleted(savedDate === today && parsed.openingCompleted);
        } catch (error) {
          console.error('Error parsing daily routine status:', error);
          localStorage.removeItem('dailyRoutineStatus');
        }
      }
    };

    checkOpeningStatus();
    
    // Listen for storage changes and custom events to update opening status
    const handleStorageChange = () => checkOpeningStatus();
    const handleOpeningCompleted = () => checkOpeningStatus();
    
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      window.addEventListener('openingRoutineCompleted', handleOpeningCompleted);
    }
    
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('openingRoutineCompleted', handleOpeningCompleted);
      }
    };
  }, []);

  if (loading) {
    return (
      <ProtectedRoute>
        <AppLayout title="Dashboard">
          <Center h={400}>
            <Loader size="lg" />
          </Center>
        </AppLayout>
      </ProtectedRoute>
    );
  }

  if (!stats) {
    return (
      <ProtectedRoute>
        <AppLayout title="Dashboard">
          <Center h={400}>
            <Text c="dimmed">Failed to load dashboard data</Text>
          </Center>
        </AppLayout>
      </ProtectedRoute>
    );
  }

  const statCards = [
    {
      title: 'Total Clients',
      value: stats.totalClients,
      icon: IconUsers,
      color: 'blue',
    },
    {
      title: 'Active Tasks',
      value: stats.activeTasks,
      icon: IconChecklist,
      color: 'green',
    },
    {
      title: 'Completed This Month',
      value: stats.completedTasksThisMonth,
      icon: IconTrendingUp,
      color: 'violet',
    },
    {
      title: 'Hours This Month',
      value: Math.round(stats.totalHoursThisMonth * 10) / 10,
      icon: IconClock,
      color: 'orange',
    },
  ];

  return (
    <ProtectedRoute>
      <AppLayout title="Dashboard">
        <ClientOnlyDashboard>
          <Stack gap="xl">
          {/* Daily Routines - Always at top */}
          <DailyRoutines />

          {/* Stats Cards */}
          <Grid>
            {statCards.map((stat, index) => (
              <Grid.Col key={index} span={{ base: 12, sm: 6, lg: 3 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between" mb="xs">
                    <Text size="sm" c="dimmed" fw={500}>
                      {stat.title}
                    </Text>
                    <ActionIcon variant="light" color={stat.color} size="sm">
                      <stat.icon size={16} />
                    </ActionIcon>
                  </Group>
                  <Text size="xl" fw={700}>
                    {stat.value}
                  </Text>
                </Card>
              </Grid.Col>
            ))}
          </Grid>

          {/* Main Content Grid */}
          <Grid>
            {/* Priority Tasks */}
            <Grid.Col span={{ base: 12, lg: 8 }}>
              <PriorityTasks openingCompleted={openingCompleted} />
            </Grid.Col>

            {/* Parking Lot */}
            <Grid.Col span={{ base: 12, lg: 4 }}>
              <ParkingLot />
            </Grid.Col>
          </Grid>

          {/* Secondary Content Grid */}
          <Grid>
            {/* Upcoming Deadlines */}
            <Grid.Col span={{ base: 12, lg: 8 }}>
              <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                <Group justify="space-between" mb="md">
                  <Text size="lg" fw={600}>
                    Upcoming Deadlines
                  </Text>
                  <Badge variant="light" color="red">
                    {stats.upcomingDeadlines.length} tasks
                  </Badge>
                </Group>
                
                {stats.upcomingDeadlines.length > 0 ? (
                  <Table>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Task</Table.Th>
                        <Table.Th>Due Date</Table.Th>
                        <Table.Th>Priority</Table.Th>
                        <Table.Th>Status</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {stats.upcomingDeadlines.map((task) => (
                        <Table.Tr key={task.id}>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {task.title}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="dimmed">
                              {formatDate(task.dueDate)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge 
                              size="sm" 
                              color={
                                task.priority === 'urgent' ? 'red' :
                                task.priority === 'high' ? 'orange' :
                                task.priority === 'medium' ? 'yellow' : 'gray'
                              }
                            >
                              {task.priority}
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
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                ) : (
                  <Center h={200}>
                    <Stack align="center" gap="xs">
                      <IconCalendar size={48} color="gray" />
                      <Text c="dimmed">No upcoming deadlines</Text>
                    </Stack>
                  </Center>
                )}
              </Card>
            </Grid.Col>

            {/* Recent Communications */}
            <Grid.Col span={{ base: 12, lg: 4 }}>
              <Card shadow="sm" padding="lg" radius="md" withBorder h="100%">
                <Group justify="space-between" mb="md">
                  <Text size="lg" fw={600}>
                    Recent Communications
                  </Text>
                  <Badge variant="light" color="blue">
                    {stats.recentCommunications.length}
                  </Badge>
                </Group>
                
                {stats.recentCommunications.length > 0 ? (
                  <Stack gap="sm">
                    {stats.recentCommunications.slice(0, 5).map((comm) => (
                      <div key={comm.id} className="p-3 bg-gray-50 rounded-md">
                        <Group justify="space-between" mb="xs">
                          <Badge size="xs" variant="light">
                            {comm.type}
                          </Badge>
                          <Text size="xs" c="dimmed">
                            {formatDate(comm.createdAt)}
                          </Text>
                        </Group>
                        <Text size="sm" fw={500} mb="xs">
                          {comm.subject || `${comm.type} communication`}
                        </Text>
                        <Text size="xs" c="dimmed" lineClamp={2}>
                          {comm.body}
                        </Text>
                      </div>
                    ))}
                  </Stack>
                ) : (
                  <Center h={200}>
                    <Stack align="center" gap="xs">
                      <IconMessage size={48} color="gray" />
                      <Text c="dimmed">No recent communications</Text>
                    </Stack>
                  </Center>
                )}
              </Card>
            </Grid.Col>
          </Grid>

          {/* Quick Actions */}
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text size="lg" fw={600} mb="md">
              Quick Actions
            </Text>
            <Group>
              <Badge size="lg" variant="light" color="blue" className="cursor-pointer hover:bg-blue-100 transition-colors">
                + New Task
              </Badge>
              <Badge size="lg" variant="light" color="green" className="cursor-pointer hover:bg-green-100 transition-colors">
                + New Client
              </Badge>
              <Badge size="lg" variant="light" color="orange" className="cursor-pointer hover:bg-orange-100 transition-colors">
                Start Timer
              </Badge>
              <Badge size="lg" variant="light" color="violet" className="cursor-pointer hover:bg-violet-100 transition-colors">
                View Calendar
              </Badge>
            </Group>
          </Card>
        </Stack>
        </ClientOnlyDashboard>
      </AppLayout>
    </ProtectedRoute>
  );
}
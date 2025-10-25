'use client';

import { useState } from 'react';
import {
  Modal,
  Stack,
  Text,
  Button,
  Group,
  Paper,
  Badge,
  ActionIcon,
  Progress,
  Card,
  Grid,
  Select,
  NumberInput,
  ScrollArea,
  Tooltip,
  Alert
} from '@mantine/core';
import { 
  IconChevronLeft, 
  IconChevronRight,
  IconAlertTriangle,
  IconUser,
  IconClock,
  IconCalendar,
  IconSettings
} from '@tabler/icons-react';
import { User } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface CapacityData {
  userId: string;
  date: Date;
  plannedHours: number;
  actualHours: number;
  availableHours: number;
  tasks: CapacityTask[];
  burnoutRisk: 'low' | 'medium' | 'high';
}

interface CapacityTask {
  id: string;
  title: string;
  estimatedHours: number;
  actualHours: number;
  status: 'scheduled' | 'in_progress' | 'completed';
}

interface CapacityPlanningCalendarProps {
  opened: boolean;
  onClose: () => void;
  users: User[];
}

// Mock capacity data
const generateMockCapacityData = (users: User[], startDate: Date, days: number): CapacityData[] => {
  const data: CapacityData[] = [];
  
  users.filter(u => u.role === 'bookkeeper').forEach(user => {
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const availableHours = 8; // Standard work day
      const plannedHours = Math.random() * 10; // Random planned hours
      const actualHours = Math.random() * plannedHours; // Random actual hours
      
      const burnoutRisk: 'low' | 'medium' | 'high' = 
        plannedHours > 10 ? 'high' :
        plannedHours > 8 ? 'medium' : 'low';
      
      const tasks: CapacityTask[] = [
        {
          id: `task-${user.id}-${i}-1`,
          title: 'Monthly Bookkeeping - Acme Corp',
          estimatedHours: 3,
          actualHours: 2.5,
          status: Math.random() > 0.5 ? 'completed' : 'in_progress'
        },
        {
          id: `task-${user.id}-${i}-2`,
          title: 'Tax Preparation - TechStart Inc',
          estimatedHours: 2,
          actualHours: 1.5,
          status: 'scheduled'
        }
      ];
      
      data.push({
        userId: user.id,
        date,
        plannedHours,
        actualHours,
        availableHours,
        tasks,
        burnoutRisk
      });
    }
  });
  
  return data;
};

export function CapacityPlanningCalendar({ opened, onClose, users }: CapacityPlanningCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  
  const bookkeepers = users.filter(u => u.role === 'bookkeeper');
  const startDate = dayjs(currentDate).startOf(viewMode);
  const endDate = dayjs(currentDate).endOf(viewMode);
  const days = endDate.diff(startDate, 'day') + 1;
  
  const capacityData = generateMockCapacityData(users, startDate.toDate(), days);

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const current = dayjs(prev);
      if (direction === 'prev') {
        return current.subtract(1, viewMode).toDate();
      } else {
        return current.add(1, viewMode).toDate();
      }
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getCapacityForUserAndDate = (userId: string, date: Date) => {
    return capacityData.find(c => 
      c.userId === userId && 
      dayjs(c.date).isSame(date, 'day')
    );
  };

  const getUtilizationColor = (planned: number, available: number) => {
    const utilization = (planned / available) * 100;
    if (utilization > 100) return 'red';
    if (utilization > 80) return 'orange';
    if (utilization > 60) return 'yellow';
    return 'green';
  };

  const getBurnoutRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
    }
  };

  const renderWeekView = () => {
    const weekStart = dayjs(currentDate).startOf('week');
    const weekDays = Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day'));
    const workDays = weekDays.filter(day => day.day() !== 0 && day.day() !== 6);

    const displayUsers = selectedUser === 'all' ? bookkeepers : bookkeepers.filter(u => u.id === selectedUser);

    return (
      <Stack>
        {/* Week header */}
        <Group justify="center" gap="md">
          {workDays.map(day => (
            <div key={day.format('YYYY-MM-DD')} style={{ width: '140px', textAlign: 'center' }}>
              <Text size="sm" fw={600}>
                {day.format('ddd')}
              </Text>
              <Text size="xs" c="dimmed">
                {day.format('MMM D')}
              </Text>
            </div>
          ))}
        </Group>

        {/* User rows */}
        <ScrollArea h={400}>
          <Stack gap="md">
            {displayUsers.map(user => (
              <Card key={user.id} p="md" withBorder>
                <Group mb="md">
                  <Text fw={500}>{user.firstName} {user.lastName}</Text>
                  <Badge variant="light">{user.role}</Badge>
                </Group>

                <Group gap="md" align="flex-start">
                  {workDays.map(day => {
                    const capacity = getCapacityForUserAndDate(user.id, day.toDate());
                    if (!capacity) return (
                      <div key={day.format('YYYY-MM-DD')} style={{ width: '140px' }}>
                        <Paper p="xs" withBorder style={{ minHeight: '100px' }}>
                          <Text size="xs" c="dimmed" ta="center">No data</Text>
                        </Paper>
                      </div>
                    );

                    const utilization = (capacity.plannedHours / capacity.availableHours) * 100;

                    return (
                      <div key={day.format('YYYY-MM-DD')} style={{ width: '140px' }}>
                        <Paper p="xs" withBorder style={{ minHeight: '100px' }}>
                          <Stack gap="xs">
                            <Group justify="space-between">
                              <Text size="xs" fw={500}>
                                {capacity.plannedHours.toFixed(1)}h
                              </Text>
                              <Badge 
                                size="xs" 
                                color={getBurnoutRiskColor(capacity.burnoutRisk)}
                              >
                                {capacity.burnoutRisk}
                              </Badge>
                            </Group>

                            <Progress
                              value={Math.min(utilization, 100)}
                              color={getUtilizationColor(capacity.plannedHours, capacity.availableHours)}
                              size="sm"
                            />

                            <Text size="xs" c="dimmed">
                              {utilization.toFixed(0)}% utilized
                            </Text>

                            {capacity.burnoutRisk === 'high' && (
                              <Tooltip label="High burnout risk - consider redistributing tasks">
                                <IconAlertTriangle size={14} color="red" />
                              </Tooltip>
                            )}
                          </Stack>
                        </Paper>
                      </div>
                    );
                  })}
                </Group>
              </Card>
            ))}
          </Stack>
        </ScrollArea>
      </Stack>
    );
  };

  const renderMonthView = () => {
    const monthStart = dayjs(currentDate).startOf('month');
    const monthEnd = dayjs(currentDate).endOf('month');
    const calendarStart = monthStart.startOf('week');
    const calendarEnd = monthEnd.endOf('week');
    
    const days = [];
    let current = calendarStart;
    
    while (current.isBefore(calendarEnd) || current.isSame(calendarEnd, 'day')) {
      days.push(current);
      current = current.add(1, 'day');
    }

    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    const displayUsers = selectedUser === 'all' ? bookkeepers : bookkeepers.filter(u => u.id === selectedUser);

    return (
      <Stack>
        {displayUsers.map(user => (
          <Card key={user.id} p="md" withBorder>
            <Group mb="md">
              <Text fw={500}>{user.firstName} {user.lastName}</Text>
              <Badge variant="light">{user.role}</Badge>
            </Group>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
              {/* Week day headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <Paper key={day} p="xs" style={{ textAlign: 'center' }}>
                  <Text size="xs" fw={600} c="dimmed">{day}</Text>
                </Paper>
              ))}

              {/* Calendar days */}
              {days.map(day => {
                const isCurrentMonth = day.isSame(currentDate, 'month');
                const isWeekend = day.day() === 0 || day.day() === 6;
                const capacity = isWeekend ? null : getCapacityForUserAndDate(user.id, day.toDate());

                return (
                  <Paper
                    key={day.format('YYYY-MM-DD')}
                    p="xs"
                    withBorder
                    style={{
                      minHeight: '60px',
                      opacity: isCurrentMonth ? 1 : 0.5,
                      backgroundColor: isWeekend ? 'var(--mantine-color-gray-0)' : undefined
                    }}
                  >
                    <Stack gap="xs">
                      <Text size="xs" fw={500}>
                        {day.format('D')}
                      </Text>

                      {capacity && (
                        <>
                          <Text size="xs">
                            {capacity.plannedHours.toFixed(1)}h
                          </Text>
                          
                          <Progress
                            value={Math.min((capacity.plannedHours / capacity.availableHours) * 100, 100)}
                            color={getUtilizationColor(capacity.plannedHours, capacity.availableHours)}
                            size="xs"
                          />

                          {capacity.burnoutRisk === 'high' && (
                            <IconAlertTriangle size={10} color="red" />
                          )}
                        </>
                      )}
                    </Stack>
                  </Paper>
                );
              })}
            </div>
          </Card>
        ))}
      </Stack>
    );
  };

  // Calculate overall team metrics
  const teamMetrics = {
    totalCapacity: capacityData.reduce((sum, c) => sum + c.availableHours, 0),
    totalPlanned: capacityData.reduce((sum, c) => sum + c.plannedHours, 0),
    highRiskDays: capacityData.filter(c => c.burnoutRisk === 'high').length,
    overutilizedDays: capacityData.filter(c => c.plannedHours > c.availableHours).length
  };

  const overallUtilization = teamMetrics.totalCapacity > 0 ? 
    (teamMetrics.totalPlanned / teamMetrics.totalCapacity) * 100 : 0;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Capacity Planning Calendar"
      size="xl"
      centered
    >
      <Stack>
        {/* Controls */}
        <Group justify="space-between">
          <Group>
            <ActionIcon variant="light" onClick={() => navigate('prev')}>
              <IconChevronLeft size={16} />
            </ActionIcon>
            
            <Text size="lg" fw={600}>
              {dayjs(currentDate).format(
                viewMode === 'week' ? '[Week of] MMM D, YYYY' : 'MMMM YYYY'
              )}
            </Text>
            
            <ActionIcon variant="light" onClick={() => navigate('next')}>
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>
          
          <Group>
            <Select
              placeholder="Select user"
              data={[
                { value: 'all', label: 'All Users' },
                ...bookkeepers.map(user => ({
                  value: user.id,
                  label: `${user.firstName} ${user.lastName}`
                }))
              ]}
              value={selectedUser}
              onChange={(value) => setSelectedUser(value || 'all')}
              style={{ width: '200px' }}
            />

            <Group>
              {(['week', 'month'] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? 'filled' : 'light'}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Button>
              ))}
            </Group>
            
            <Button variant="light" size="sm" onClick={goToToday}>
              Today
            </Button>
          </Group>
        </Group>

        {/* Team Metrics */}
        <Grid>
          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconClock size={16} />
                  <Text size="sm" fw={500}>Overall Utilization</Text>
                </Group>
                <Text size="xl" fw={700} c={overallUtilization > 100 ? 'red' : overallUtilization > 80 ? 'orange' : 'green'}>
                  {overallUtilization.toFixed(1)}%
                </Text>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconUser size={16} />
                  <Text size="sm" fw={500}>High Risk Days</Text>
                </Group>
                <Text size="xl" fw={700} c={teamMetrics.highRiskDays > 0 ? 'red' : 'green'}>
                  {teamMetrics.highRiskDays}
                </Text>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconAlertTriangle size={16} />
                  <Text size="sm" fw={500}>Overutilized Days</Text>
                </Group>
                <Text size="xl" fw={700} c={teamMetrics.overutilizedDays > 0 ? 'red' : 'green'}>
                  {teamMetrics.overutilizedDays}
                </Text>
              </Stack>
            </Card>
          </Grid.Col>

          <Grid.Col span={3}>
            <Card p="md" withBorder>
              <Stack gap="xs">
                <Group gap="xs">
                  <IconCalendar size={16} />
                  <Text size="sm" fw={500}>Total Planned Hours</Text>
                </Group>
                <Text size="xl" fw={700}>
                  {teamMetrics.totalPlanned.toFixed(1)}h
                </Text>
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>

        {/* Alerts */}
        {teamMetrics.highRiskDays > 0 && (
          <Alert icon={<IconAlertTriangle size={16} />} color="red">
            <Text size="sm">
              <strong>Burnout Risk Alert:</strong> {teamMetrics.highRiskDays} day(s) with high burnout risk detected. 
              Consider redistributing tasks or adjusting schedules.
            </Text>
          </Alert>
        )}

        {teamMetrics.overutilizedDays > 0 && (
          <Alert icon={<IconAlertTriangle size={16} />} color="orange">
            <Text size="sm">
              <strong>Overutilization Alert:</strong> {teamMetrics.overutilizedDays} day(s) with more planned work than available capacity.
            </Text>
          </Alert>
        )}

        {/* Calendar View */}
        {viewMode === 'week' ? renderWeekView() : renderMonthView()}
      </Stack>
    </Modal>
  );
}
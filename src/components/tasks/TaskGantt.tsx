'use client';

import { useState, useMemo } from 'react';
import { 
  Paper, 
  Text, 
  Group, 
  ActionIcon, 
  Badge,
  Stack,
  ScrollArea,
  Tooltip,
  Progress,
  Button
} from '@mantine/core';
import { 
  IconChevronLeft, 
  IconChevronRight,
  IconUser,
  IconCalendar
} from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskGanttProps {
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
}

interface GanttTaskProps {
  task: Task;
  user?: User;
  company?: Company;
  onTaskClick: (task: Task) => void;
  startDate: Date;
  endDate: Date;
  dayWidth: number;
}

function GanttTask({ task, user, company, onTaskClick, startDate, endDate, dayWidth }: GanttTaskProps) {
  const taskStart = dayjs(task.startDate);
  const taskDue = dayjs(task.dueDate);
  const ganttStart = dayjs(startDate);
  const ganttEnd = dayjs(endDate);
  
  // Calculate position and width
  const startOffset = Math.max(0, taskStart.diff(ganttStart, 'day'));
  const taskDuration = taskDue.diff(taskStart, 'day') + 1;
  const visibleDuration = Math.min(
    taskDuration,
    ganttEnd.diff(taskStart, 'day') + 1
  );
  
  const left = startOffset * dayWidth;
  const width = Math.max(dayWidth, visibleDuration * dayWidth);
  
  const priorityColors = {
    low: 'gray',
    medium: 'blue',
    high: 'orange',
    urgent: 'red'
  };

  const statusColors = {
    not_started: 'gray',
    in_progress: 'blue',
    pending_client: 'yellow',
    completed: 'green',
    cancelled: 'red'
  };

  // Calculate progress based on status
  const getProgress = () => {
    switch (task.status) {
      case 'not_started': return 0;
      case 'in_progress': return 50;
      case 'pending_client': return 75;
      case 'completed': return 100;
      case 'cancelled': return 0;
      default: return 0;
    }
  };

  return (
    <Group gap="md" style={{ minHeight: '60px', alignItems: 'center' }}>
      {/* Task info column */}
      <div style={{ width: '300px', flexShrink: 0 }}>
        <Stack gap="xs">
          <Group justify="space-between">
            <Text size="sm" fw={500} lineClamp={1}>
              {task.title}
            </Text>
            <Badge size="xs" color={priorityColors[task.priority]}>
              {task.priority}
            </Badge>
          </Group>
          
          <Group gap="xs">
            <Text size="xs" c="dimmed" truncate>
              {company?.name}
            </Text>
            <Tooltip label={user ? `${user.firstName} ${user.lastName}` : 'Unassigned'}>
              <Badge size="xs" variant="light">
                {user ? `${user.firstName[0]}${user.lastName[0]}` : '?'}
              </Badge>
            </Tooltip>
          </Group>
          
          <Group gap="xs">
            <IconCalendar size={12} />
            <Text size="xs" c="dimmed">
              {taskStart.format('MMM D')} - {taskDue.format('MMM D')}
            </Text>
          </Group>
        </Stack>
      </div>

      {/* Gantt bar */}
      <div style={{ position: 'relative', flex: 1, height: '30px' }}>
        <div
          style={{
            position: 'absolute',
            left: `${left}px`,
            width: `${width}px`,
            height: '20px',
            backgroundColor: `var(--mantine-color-${statusColors[task.status]}-2)`,
            border: `2px solid var(--mantine-color-${statusColors[task.status]}-6)`,
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden'
          }}
          onClick={() => onTaskClick(task)}
        >
          <Progress
            value={getProgress()}
            color={statusColors[task.status]}
            size="sm"
            style={{ width: '100%' }}
          />
          
          {width > 60 && (
            <Text 
              size="xs" 
              style={{ 
                position: 'absolute', 
                left: '8px', 
                color: 'var(--mantine-color-dark-9)',
                fontWeight: 500
              }}
            >
              {task.title.length > 15 ? `${task.title.substring(0, 15)}...` : task.title}
            </Text>
          )}
        </div>
        
        {task.isRecurring && (
          <Badge 
            size="xs" 
            variant="outline" 
            color="blue"
            style={{
              position: 'absolute',
              left: `${left + width + 8}px`,
              top: '2px'
            }}
          >
            Recurring
          </Badge>
        )}
      </div>
    </Group>
  );
}

export function TaskGantt({ tasks, users, companies, onTaskClick }: TaskGanttProps) {
  const [viewRange, setViewRange] = useState<'week' | 'month' | 'quarter'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());

  const { startDate, endDate, dayWidth } = useMemo(() => {
    const current = dayjs(currentDate);
    let start: dayjs.Dayjs;
    let end: dayjs.Dayjs;
    let width: number;

    switch (viewRange) {
      case 'week':
        start = current.startOf('week');
        end = current.endOf('week');
        width = 80; // Wider days for week view
        break;
      case 'month':
        start = current.startOf('month');
        end = current.endOf('month');
        width = 25; // Medium width for month view
        break;
      case 'quarter':
        start = current.startOf('quarter');
        end = current.endOf('quarter');
        width = 8; // Narrow days for quarter view
        break;
    }

    return {
      startDate: start.toDate(),
      endDate: end.toDate(),
      dayWidth: width
    };
  }, [currentDate, viewRange]);

  const navigate = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const current = dayjs(prev);
      if (direction === 'prev') {
        return current.subtract(1, viewRange).toDate();
      } else {
        return current.add(1, viewRange).toDate();
      }
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Generate date headers
  const dateHeaders = useMemo(() => {
    const headers = [];
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    let current = start;

    while (current.isBefore(end) || current.isSame(end, 'day')) {
      headers.push(current.toDate());
      current = current.add(1, 'day');
    }

    return headers;
  }, [startDate, endDate]);

  // Filter and sort tasks
  const visibleTasks = useMemo(() => {
    return tasks
      .filter(task => {
        const taskStart = dayjs(task.startDate);
        const taskEnd = dayjs(task.dueDate);
        const rangeStart = dayjs(startDate);
        const rangeEnd = dayjs(endDate);
        
        // Show task if it overlaps with the current view range
        return taskStart.isBefore(rangeEnd) && taskEnd.isAfter(rangeStart);
      })
      .sort((a, b) => {
        // Sort by start date, then by priority
        const dateCompare = dayjs(a.startDate).diff(dayjs(b.startDate));
        if (dateCompare !== 0) return dateCompare;
        
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });
  }, [tasks, startDate, endDate]);

  const totalWidth = dateHeaders.length * dayWidth;

  return (
    <Stack>
      <Group justify="space-between">
        <Group>
          <ActionIcon variant="light" onClick={() => navigate('prev')}>
            <IconChevronLeft size={16} />
          </ActionIcon>
          
          <Text size="lg" fw={600}>
            {dayjs(currentDate).format(
              viewRange === 'week' ? 'MMM D, YYYY' :
              viewRange === 'month' ? 'MMMM YYYY' :
              'YYYY [Q]Q'
            )}
          </Text>
          
          <ActionIcon variant="light" onClick={() => navigate('next')}>
            <IconChevronRight size={16} />
          </ActionIcon>
        </Group>
        
        <Group>
          <Group>
            {(['week', 'month', 'quarter'] as const).map((range) => (
              <Button
                key={range}
                variant={viewRange === range ? 'filled' : 'light'}
                size="sm"
                onClick={() => setViewRange(range)}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Button>
            ))}
          </Group>
          
          <Button variant="light" size="sm" onClick={goToToday}>
            Today
          </Button>
        </Group>
      </Group>

      <Paper withBorder>
        <ScrollArea>
          <div style={{ minWidth: `${300 + totalWidth + 100}px` }}>
            {/* Header */}
            <Group gap="md" p="md" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
              <div style={{ width: '300px', flexShrink: 0 }}>
                <Text fw={600}>Task</Text>
              </div>
              
              <div style={{ display: 'flex', flex: 1 }}>
                {dateHeaders.map((date, index) => (
                  <div
                    key={index}
                    style={{
                      width: `${dayWidth}px`,
                      textAlign: 'center',
                      borderRight: index < dateHeaders.length - 1 ? '1px solid var(--mantine-color-gray-2)' : undefined
                    }}
                  >
                    <Text size="xs" c="dimmed">
                      {viewRange === 'week' ? dayjs(date).format('ddd') :
                       viewRange === 'month' ? dayjs(date).format('D') :
                       dayjs(date).format('MMM')}
                    </Text>
                    {viewRange !== 'quarter' && (
                      <Text size="xs" c="dimmed">
                        {viewRange === 'week' ? dayjs(date).format('M/D') :
                         dayjs(date).format('ddd')}
                      </Text>
                    )}
                  </div>
                ))}
              </div>
            </Group>

            {/* Tasks */}
            <ScrollArea h={400}>
              <Stack gap={0}>
                {visibleTasks.map((task, index) => {
                  const user = users.find(u => u.id === task.assignedUserId);
                  const company = companies.find(c => c.id === task.companyId);
                  
                  return (
                    <div
                      key={task.id}
                      style={{
                        padding: '8px 16px',
                        borderBottom: index < visibleTasks.length - 1 ? '1px solid var(--mantine-color-gray-1)' : undefined,
                        backgroundColor: index % 2 === 0 ? 'var(--mantine-color-gray-0)' : undefined
                      }}
                    >
                      <GanttTask
                        task={task}
                        user={user}
                        company={company}
                        onTaskClick={onTaskClick}
                        startDate={startDate}
                        endDate={endDate}
                        dayWidth={dayWidth}
                      />
                    </div>
                  );
                })}
                
                {visibleTasks.length === 0 && (
                  <div style={{ padding: '40px', textAlign: 'center' }}>
                    <Text c="dimmed">No tasks in this time range</Text>
                  </div>
                )}
              </Stack>
            </ScrollArea>
          </div>
        </ScrollArea>
      </Paper>
    </Stack>
  );
}
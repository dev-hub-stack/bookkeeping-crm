'use client';

import { useState } from 'react';
import { 
  Paper, 
  Text, 
  Group, 
  ActionIcon, 
  Badge,
  Stack,
  Tooltip,
  Card,
  ScrollArea,
  Button
} from '@mantine/core';
import { 
  IconChevronLeft, 
  IconChevronRight, 
  IconCalendarEvent,
  IconClock,
  IconUser
} from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskCalendarProps {
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
}

interface CalendarTaskProps {
  task: Task;
  user?: User;
  company?: Company;
  onTaskClick: (task: Task) => void;
}

function CalendarTask({ task, user, company, onTaskClick }: CalendarTaskProps) {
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

  return (
    <Card 
      size="xs" 
      padding="xs" 
      radius="sm" 
      withBorder
      style={{ cursor: 'pointer', marginBottom: '4px' }}
      onClick={() => onTaskClick(task)}
    >
      <Group justify="space-between" gap="xs">
        <Text size="xs" fw={500} lineClamp={1} style={{ flex: 1 }}>
          {task.title}
        </Text>
        <Badge size="xs" color={priorityColors[task.priority]}>
          {task.priority[0].toUpperCase()}
        </Badge>
      </Group>
      
      <Group gap="xs" mt={2}>
        <Badge size="xs" variant="light" color={statusColors[task.status]}>
          {task.status.replace('_', ' ')}
        </Badge>
        <Text size="xs" c="dimmed" truncate>
          {company?.name}
        </Text>
      </Group>
      
      {task.isRecurring && (
        <Badge size="xs" variant="outline" color="blue" mt={2}>
          Recurring
        </Badge>
      )}
    </Card>
  );
}

interface CalendarDayProps {
  date: Date;
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function CalendarDay({ date, tasks, users, companies, onTaskClick, isCurrentMonth, isToday }: CalendarDayProps) {
  const dayTasks = tasks.filter(task => 
    dayjs(task.dueDate).isSame(date, 'day')
  );

  return (
    <Paper 
      p="xs" 
      withBorder 
      style={{ 
        minHeight: '120px',
        backgroundColor: isToday ? 'var(--mantine-color-blue-0)' : undefined,
        opacity: isCurrentMonth ? 1 : 0.5
      }}
    >
      <Group justify="space-between" mb="xs">
        <Text 
          size="sm" 
          fw={isToday ? 600 : 400}
          c={isToday ? 'blue' : isCurrentMonth ? undefined : 'dimmed'}
        >
          {date.getDate()}
        </Text>
        {dayTasks.length > 0 && (
          <Badge size="xs" variant="light">
            {dayTasks.length}
          </Badge>
        )}
      </Group>

      <ScrollArea h={80}>
        <Stack gap={2}>
          {dayTasks.slice(0, 3).map((task) => {
            const user = users.find(u => u.id === task.assignedUserId);
            const company = companies.find(c => c.id === task.companyId);
            
            return (
              <CalendarTask
                key={task.id}
                task={task}
                user={user}
                company={company}
                onTaskClick={onTaskClick}
              />
            );
          })}
          {dayTasks.length > 3 && (
            <Text size="xs" c="dimmed" ta="center">
              +{dayTasks.length - 3} more
            </Text>
          )}
        </Stack>
      </ScrollArea>
    </Paper>
  );
}

export function TaskCalendar({ tasks, users, companies, onTaskClick }: TaskCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const today = new Date();
  const startOfMonth = dayjs(currentDate).startOf('month');
  const endOfMonth = dayjs(currentDate).endOf('month');
  const startOfCalendar = startOfMonth.startOf('week');
  const endOfCalendar = endOfMonth.endOf('week');
  
  const days = [];
  let current = startOfCalendar;
  
  while (current.isBefore(endOfCalendar) || current.isSame(endOfCalendar, 'day')) {
    days.push(current.toDate());
    current = current.add(1, 'day');
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Stack>
      <Group justify="space-between">
        <Group>
          <ActionIcon variant="light" onClick={() => navigateMonth('prev')}>
            <IconChevronLeft size={16} />
          </ActionIcon>
          
          <Text size="lg" fw={600}>
            {dayjs(currentDate).format('MMMM YYYY')}
          </Text>
          
          <ActionIcon variant="light" onClick={() => navigateMonth('next')}>
            <IconChevronRight size={16} />
          </ActionIcon>
        </Group>
        
        <Button variant="light" size="sm" onClick={goToToday}>
          Today
        </Button>
      </Group>

      <Paper withBorder>
        {/* Week day headers */}
        <Group gap={0} grow>
          {weekDays.map((day) => (
            <Paper key={day} p="sm" style={{ textAlign: 'center', borderRadius: 0 }}>
              <Text size="sm" fw={600} c="dimmed">
                {day}
              </Text>
            </Paper>
          ))}
        </Group>

        {/* Calendar grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
          {days.map((date, index) => {
            const isCurrentMonth = dayjs(date).isSame(currentDate, 'month');
            const isToday = dayjs(date).isSame(today, 'day');
            
            return (
              <CalendarDay
                key={index}
                date={date}
                tasks={tasks}
                users={users}
                companies={companies}
                onTaskClick={onTaskClick}
                isCurrentMonth={isCurrentMonth}
                isToday={isToday}
              />
            );
          })}
        </div>
      </Paper>
    </Stack>
  );
}
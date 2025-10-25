'use client';

import { useState } from 'react';
import { 
  Paper, 
  Text, 
  Stack, 
  Badge, 
  Group, 
  ActionIcon, 
  Avatar,
  Tooltip,
  Card,
  ScrollArea
} from '@mantine/core';
import { 
  IconCalendar, 
  IconClock, 
  IconUser, 
  IconGripVertical,
  IconDots
} from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
// import { useDragAndDrop } from '@mantine/hooks'; // Not needed for basic drag and drop

interface TaskBoardProps {
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
  onTaskStatusChange: (taskId: string, newStatus: Task['status']) => void;
}

interface TaskCardProps {
  task: Task;
  user?: User;
  company?: Company;
  onTaskClick: (task: Task) => void;
  isDragging?: boolean;
}

function TaskCard({ task, user, company, onTaskClick, isDragging }: TaskCardProps) {
  const priorityColors = {
    low: 'gray',
    medium: 'blue',
    high: 'orange',
    urgent: 'red'
  };

  const typeColors = {
    bookkeeping: 'blue',
    tax_prep: 'green',
    payroll: 'purple',
    cleanup: 'orange',
    setup: 'teal',
    consultation: 'pink'
  };

  return (
    <Card 
      shadow="sm" 
      padding="sm" 
      radius="md" 
      withBorder
      style={{ 
        cursor: 'pointer',
        opacity: isDragging ? 0.5 : 1,
        transform: isDragging ? 'rotate(5deg)' : 'none'
      }}
      onClick={() => onTaskClick(task)}
    >
      <Group justify="space-between" mb="xs">
        <Badge color={typeColors[task.type]} size="sm">
          {task.type.replace('_', ' ')}
        </Badge>
        <Group gap={4}>
          <Badge color={priorityColors[task.priority]} size="xs">
            {task.priority}
          </Badge>
          <ActionIcon size="xs" variant="subtle" color="gray">
            <IconDots size={12} />
          </ActionIcon>
        </Group>
      </Group>

      <Text fw={500} size="sm" mb="xs" lineClamp={2}>
        {task.title}
      </Text>

      <Text size="xs" c="dimmed" mb="sm" lineClamp={2}>
        {task.description}
      </Text>

      <Stack gap="xs">
        <Group justify="space-between" gap="xs">
          <Group gap="xs">
            <IconCalendar size={12} />
            <Text size="xs" c="dimmed">
              {task.dueDate.toLocaleDateString()}
            </Text>
          </Group>
          <Group gap="xs">
            <IconClock size={12} />
            <Text size="xs" c="dimmed">
              {task.estimatedHours}h
            </Text>
          </Group>
        </Group>

        <Group justify="space-between">
          <Text size="xs" c="dimmed" truncate style={{ flex: 1 }}>
            {company?.name}
          </Text>
          <Tooltip label={user ? `${user.firstName} ${user.lastName}` : 'Unassigned'}>
            <Avatar size="xs" radius="xl">
              {user ? `${user.firstName[0]}${user.lastName[0]}` : '?'}
            </Avatar>
          </Tooltip>
        </Group>
      </Stack>
    </Card>
  );
}

interface ColumnProps {
  title: string;
  status: Task['status'];
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
  onDrop: (taskId: string, newStatus: Task['status']) => void;
}

function Column({ title, status, tasks, users, companies, onTaskClick, onDrop }: ColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    onDrop(taskId, status);
  };

  return (
    <Paper 
      p="md" 
      withBorder 
      style={{ 
        minHeight: '600px',
        backgroundColor: isDragOver ? 'var(--mantine-color-blue-0)' : undefined,
        borderColor: isDragOver ? 'var(--mantine-color-blue-4)' : undefined
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Group justify="space-between" mb="md">
        <Text fw={600} size="sm">
          {title}
        </Text>
        <Badge variant="light" size="sm">
          {tasks.length}
        </Badge>
      </Group>

      <ScrollArea h={520}>
        <Stack gap="sm">
          {tasks.map((task) => {
            const user = users.find(u => u.id === task.assignedUserId);
            const company = companies.find(c => c.id === task.companyId);
            
            return (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', task.id);
                }}
              >
                <TaskCard
                  task={task}
                  user={user}
                  company={company}
                  onTaskClick={onTaskClick}
                />
              </div>
            );
          })}
        </Stack>
      </ScrollArea>
    </Paper>
  );
}

export function TaskBoard({ tasks, users, companies, onTaskClick, onTaskStatusChange }: TaskBoardProps) {
  const columns = [
    { title: 'Not Started', status: 'not_started' as const },
    { title: 'In Progress', status: 'in_progress' as const },
    { title: 'Pending Client', status: 'pending_client' as const },
    { title: 'Completed', status: 'completed' as const },
  ];

  const handleDrop = (taskId: string, newStatus: Task['status']) => {
    onTaskStatusChange(taskId, newStatus);
  };

  return (
    <ScrollArea>
      <Group align="flex-start" gap="md" style={{ minWidth: '1200px' }}>
        {columns.map((column) => {
          const columnTasks = tasks.filter(task => task.status === column.status);
          
          return (
            <div key={column.status} style={{ flex: 1, minWidth: '280px' }}>
              <Column
                title={column.title}
                status={column.status}
                tasks={columnTasks}
                users={users}
                companies={companies}
                onTaskClick={onTaskClick}
                onDrop={handleDrop}
              />
            </div>
          );
        })}
      </Group>
    </ScrollArea>
  );
}
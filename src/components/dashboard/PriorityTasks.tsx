'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Text,
  Stack,
  Group,
  Button,
  Badge,
  ActionIcon,
  Select,
  Loader,
  Center,
  Alert,
  Progress,
  Tooltip,
} from '@mantine/core';
import {
  IconClock,
  IconUser,
  IconRefresh,
  IconArrowRight,
  IconAlertCircle,
  IconCheck,
  IconPlayerPlay,
  IconPlayerPause,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { MockAPI } from '@/lib/mock-api';
import { getDaysUntilDue, formatDate } from '@/lib/utils/date';
import { Task } from '@/lib/sample-data/types';
import { ClientOnly } from '@/components/common/ClientOnly';

interface PriorityTasksProps {
  openingCompleted: boolean;
}

export function PriorityTasks({ openingCompleted }: PriorityTasksProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxTasks, setMaxTasks] = useState<string>('5');
  const [activeTimers, setActiveTimers] = useState<Set<string>>(new Set());


  const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
  const statusOrder = { not_started: 3, in_progress: 2, pending_client: 1, completed: 0, cancelled: 0 };

  useEffect(() => {
    loadPriorityTasks();
  }, [maxTasks]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPriorityTasks = async () => {
    try {
      setLoading(true);
      const allTasks = await MockAPI.getTasks();
      
      // Filter and sort tasks by priority and status
      const activeTasks = allTasks
        .filter(task => task.status !== 'completed' && task.status !== 'cancelled')
        .sort((a, b) => {
          // First sort by priority (urgent first)
          const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
          if (priorityDiff !== 0) return priorityDiff;
          
          // Then by status (in_progress first, then not_started)
          const statusDiff = statusOrder[b.status] - statusOrder[a.status];
          if (statusDiff !== 0) return statusDiff;
          
          // Finally by due date (earliest first)
          return a.dueDate.getTime() - b.dueDate.getTime();
        })
        .slice(0, parseInt(maxTasks));

      setTasks(activeTasks);
    } catch (error) {
      console.error('Failed to load priority tasks:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to load priority tasks',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await MockAPI.updateTaskStatus(taskId, newStatus);
      
      // If task is completed or moved to pending_client, refresh the list
      if (newStatus === 'completed' || newStatus === 'pending_client') {
        await loadPriorityTasks();
        notifications.show({
          title: 'Task Updated',
          message: newStatus === 'completed' 
            ? 'Task completed! Next priority task loaded.' 
            : 'Task moved to pending client. Next priority task loaded.',
          color: 'green',
        });
      } else {
        // Just update the local state for other status changes
        setTasks(prev => prev.map(task => 
          task.id === taskId ? { ...task, status: newStatus as Task['status'] } : task
        ));
        notifications.show({
          title: 'Task Updated',
          message: `Task status changed to ${newStatus.replace('_', ' ')}`,
          color: 'blue',
        });
      }
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update task status',
        color: 'red',
      });
    }
  };

  const toggleTimer = (taskId: string) => {
    setActiveTimers(prev => {
      const newTimers = new Set(prev);
      if (newTimers.has(taskId)) {
        newTimers.delete(taskId);
        notifications.show({
          title: 'Timer Stopped',
          message: 'Time tracking paused for this task',
          color: 'orange',
        });
      } else {
        // Stop all other timers (only one active at a time)
        newTimers.clear();
        newTimers.add(taskId);
        notifications.show({
          title: 'Timer Started',
          message: 'Time tracking started for this task',
          color: 'green',
        });
      }
      return newTimers;
    });
  };



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not_started': return 'gray';
      case 'in_progress': return 'blue';
      case 'pending_client': return 'yellow';
      case 'completed': return 'green';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'gray';
      default: return 'gray';
    }
  };

  if (!openingCompleted) {
    return (
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Priority Tasks
          </Text>
          <Badge variant="light" color="blue">
            Locked
          </Badge>
        </Group>
        
        <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light">
          Complete your opening day routine to access your priority tasks.
        </Alert>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Priority Tasks
          </Text>
        </Group>
        <Center h={200}>
          <Loader size="lg" />
        </Center>
      </Card>
    );
  }

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={600}>
          Priority Tasks
        </Text>
        <Group gap="xs">
          <Select
            value={maxTasks}
            onChange={(value) => setMaxTasks(value || '5')}
            data={[
              { value: '3', label: '3 tasks' },
              { value: '4', label: '4 tasks' },
              { value: '5', label: '5 tasks' },
            ]}
            size="xs"
            w={100}
          />
          <ActionIcon variant="light" onClick={loadPriorityTasks} size="sm">
            <IconRefresh size={16} />
          </ActionIcon>
        </Group>
      </Group>

      {tasks.length === 0 ? (
        <Center h={200}>
          <Stack align="center" gap="xs">
            <IconCheck size={48} color="green" />
            <Text c="dimmed">All priority tasks completed!</Text>
            <Text size="sm" c="dimmed">Great job staying on top of your work.</Text>
          </Stack>
        </Center>
      ) : (
        <Stack gap="md">
          {tasks.map((task, index) => {
            const isTimerActive = activeTimers.has(task.id);
            
            return (
              <Card key={task.id} padding="md" withBorder className="bg-gray-50">
                <Stack gap="sm">
                  <Group justify="space-between" align="flex-start">
                    <div className="flex-1">
                      <Group gap="xs" mb="xs">
                        <Badge size="xs" color="blue" variant="light">
                          #{index + 1}
                        </Badge>
                        <Badge 
                          size="xs" 
                          color={getPriorityColor(task.priority)}
                          variant="filled"
                        >
                          {task.priority}
                        </Badge>
                        <Badge 
                          size="xs" 
                          color={getStatusColor(task.status)}
                          variant="light"
                        >
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </Group>
                      
                      <Text fw={500} size="sm" mb="xs">
                        {task.title}
                      </Text>
                      
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {task.description}
                      </Text>
                      
                      <Group gap="md" mt="xs">
                        <Group gap="xs">
                          <IconClock size={14} />
                          <Text size="xs" c="dimmed">
                            {task.estimatedHours}h est.
                          </Text>
                        </Group>
                        
                        <Group gap="xs">
                          <IconUser size={14} />
                          <Text size="xs" c="dimmed">
                            Due {formatDate(task.dueDate)}
                          </Text>
                        </Group>
                        
                        <ClientOnly>
                          {(() => {
                            const daysUntil = getDaysUntilDue(task.dueDate);
                            const overdue = daysUntil < 0;
                            const dueSoon = daysUntil <= 2 && daysUntil >= 0;
                            
                            if (overdue || dueSoon) {
                              return (
                                <Badge 
                                  size="xs" 
                                  color={overdue ? "red" : "orange"}
                                  variant="light"
                                >
                                  {overdue ? `${Math.abs(daysUntil)} days overdue` : `Due in ${daysUntil} days`}
                                </Badge>
                              );
                            }
                            return null;
                          })()}
                        </ClientOnly>
                      </Group>
                    </div>
                    
                    <Group gap="xs">
                      <Tooltip label={isTimerActive ? "Stop Timer" : "Start Timer"}>
                        <ActionIcon
                          variant={isTimerActive ? "filled" : "light"}
                          color={isTimerActive ? "green" : "blue"}
                          size="sm"
                          onClick={() => toggleTimer(task.id)}
                        >
                          {isTimerActive ? <IconPlayerPause size={14} /> : <IconPlayerPlay size={14} />}
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Group>
                  
                  {task.actualHours > 0 && (
                    <div>
                      <Group justify="space-between" mb="xs">
                        <Text size="xs" c="dimmed">Progress</Text>
                        <Text size="xs" c="dimmed">
                          {task.actualHours}h / {task.estimatedHours}h
                        </Text>
                      </Group>
                      <Progress 
                        value={(task.actualHours / task.estimatedHours) * 100} 
                        size="xs"
                        color={task.actualHours > task.estimatedHours ? "red" : "blue"}
                      />
                    </div>
                  )}
                  
                  <Group justify="space-between">
                    <Select
                      placeholder="Update status"
                      data={[
                        { value: 'not_started', label: 'Not Started' },
                        { value: 'in_progress', label: 'In Progress' },
                        { value: 'pending_client', label: 'Pending Client' },
                        { value: 'completed', label: 'Completed' },
                      ]}
                      value={task.status}
                      onChange={(value) => value && handleStatusChange(task.id, value)}
                      size="xs"
                      w={140}
                    />
                    
                    <Group gap="xs">
                      {task.status === 'pending_client' && (
                        <Button
                          size="xs"
                          variant="light"
                          color="blue"
                          rightSection={<IconArrowRight size={12} />}
                          onClick={() => handleStatusChange(task.id, 'in_progress')}
                        >
                          Resume
                        </Button>
                      )}
                      
                      {task.status !== 'completed' && (
                        <Button
                          size="xs"
                          variant="light"
                          color="green"
                          rightSection={<IconCheck size={12} />}
                          onClick={() => handleStatusChange(task.id, 'completed')}
                        >
                          Complete
                        </Button>
                      )}
                    </Group>
                  </Group>
                </Stack>
              </Card>
            );
          })}
          
          <Text size="xs" c="dimmed" ta="center" mt="md">
            Showing top {tasks.length} priority tasks. Complete tasks to see more.
          </Text>
        </Stack>
      )}
    </Card>
  );
}
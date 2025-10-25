'use client';

import { useState } from 'react';
import {
  Card,
  Text,
  Stack,
  Group,
  Button,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Modal,
  Badge,
  ActionIcon,
  Alert,
  Divider,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { formatDate } from '@/lib/utils/date';
import {
  IconPlus,
  IconClock,
  IconSend,
  IconTrash,
  IconAlertCircle,
} from '@tabler/icons-react';
import { seededRandom } from '@/lib/utils/seeded-random';

interface QuickTask {
  id: string;
  title: string;
  description: string;
  type: 'bookkeeping' | 'tax_prep' | 'payroll' | 'cleanup' | 'setup' | 'consultation' | 'ad_hoc';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedHours: number;
  clientName?: string;
  companyName?: string;
  dueDate?: Date;
  createdAt: Date;
}

export function ParkingLot() {
  const [opened, { open, close }] = useDisclosure(false);
  const [quickTasks, setQuickTasks] = useState<QuickTask[]>([]);
  const [newTask, setNewTask] = useState<{
    title: string;
    description: string;
    type: QuickTask['type'];
    priority: QuickTask['priority'];
    estimatedHours: number;
    clientName: string;
    companyName: string;
    dueDate: string;
  }>({
    title: '',
    description: '',
    type: 'ad_hoc',
    priority: 'medium',
    estimatedHours: 1,
    clientName: '',
    companyName: '',
    dueDate: '',
  });



  const taskTypes = [
    { value: 'ad_hoc', label: 'Ad Hoc Request' },
    { value: 'bookkeeping', label: 'Bookkeeping' },
    { value: 'tax_prep', label: 'Tax Preparation' },
    { value: 'payroll', label: 'Payroll' },
    { value: 'cleanup', label: 'Cleanup Project' },
    { value: 'setup', label: 'Setup Project' },
    { value: 'consultation', label: 'Consultation' },
  ];

  const priorities = [
    { value: 'low', label: 'Low Priority' },
    { value: 'medium', label: 'Medium Priority' },
    { value: 'high', label: 'High Priority' },
    { value: 'urgent', label: 'Urgent' },
  ];

  const handleAddTask = () => {
    if (!newTask.title.trim()) {
      notifications.show({
        title: 'Missing Information',
        message: 'Please enter a task title',
        color: 'red',
      });
      return;
    }

    const quickTask: QuickTask = {
      id: seededRandom.id(),
      title: newTask.title,
      description: newTask.description,
      type: newTask.type,
      priority: newTask.priority,
      estimatedHours: newTask.estimatedHours,
      clientName: newTask.clientName || undefined,
      companyName: newTask.companyName || undefined,
      dueDate: newTask.dueDate ? new Date(newTask.dueDate) : undefined,
      createdAt: new Date(),
    };

    setQuickTasks(prev => [...prev, quickTask]);
    
    // Reset form
    setNewTask({
      title: '',
      description: '',
      type: 'ad_hoc',
      priority: 'medium',
      estimatedHours: 1,
      clientName: '',
      companyName: '',
      dueDate: '',
    });

    notifications.show({
      title: 'Task Added',
      message: 'Task added to parking lot. It will be reviewed by your project manager.',
      color: 'green',
    });

    close();
  };

  const handleRemoveTask = (taskId: string) => {
    setQuickTasks(prev => prev.filter(task => task.id !== taskId));
    notifications.show({
      title: 'Task Removed',
      message: 'Task removed from parking lot',
      color: 'blue',
    });
  };

  const handleSubmitAll = async () => {
    if (quickTasks.length === 0) {
      notifications.show({
        title: 'No Tasks',
        message: 'No tasks to submit',
        color: 'yellow',
      });
      return;
    }

    // Here you would typically send all tasks to your backend/project manager
    console.log('Submitting tasks to project manager:', quickTasks);
    
    setQuickTasks([]);
    
    notifications.show({
      title: 'Tasks Submitted',
      message: `${quickTasks.length} tasks submitted to your project manager for review and scheduling.`,
      color: 'green',
    });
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'ad_hoc': return 'blue';
      case 'bookkeeping': return 'green';
      case 'tax_prep': return 'violet';
      case 'payroll': return 'orange';
      case 'cleanup': return 'red';
      case 'setup': return 'cyan';
      case 'consultation': return 'pink';
      default: return 'gray';
    }
  };

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <div>
          <Text size="lg" fw={600}>
            Parking Lot
          </Text>
          <Text size="sm" c="dimmed">
            Quick entry for tasks that come up during the day
          </Text>
        </div>
        <Group gap="xs">
          {quickTasks.length > 0 && (
            <Badge variant="light" color="blue">
              {quickTasks.length} pending
            </Badge>
          )}
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={open}
            size="sm"
          >
            Add Task
          </Button>
        </Group>
      </Group>

      {quickTasks.length === 0 ? (
        <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light">
          No tasks in the parking lot. Use the &quot;Add Task&quot; button to quickly capture tasks that come up during your day.
        </Alert>
      ) : (
        <Stack gap="md">
          <Stack gap="sm">
            {quickTasks.map((task) => (
              <Card key={task.id} padding="sm" withBorder className="bg-gray-50">
                <Group justify="space-between" align="flex-start">
                  <div className="flex-1">
                    <Group gap="xs" mb="xs">
                      <Badge 
                        size="xs" 
                        color={getTypeColor(task.type)}
                        variant="light"
                      >
                        {taskTypes.find(t => t.value === task.type)?.label}
                      </Badge>
                      <Badge 
                        size="xs" 
                        color={getPriorityColor(task.priority)}
                        variant="filled"
                      >
                        {task.priority}
                      </Badge>
                      {task.dueDate && (
                        <Badge size="xs" color="gray" variant="light">
                          Due {formatDate(task.dueDate)}
                        </Badge>
                      )}
                    </Group>
                    
                    <Text fw={500} size="sm" mb="xs">
                      {task.title}
                    </Text>
                    
                    {task.description && (
                      <Text size="xs" c="dimmed" mb="xs" lineClamp={2}>
                        {task.description}
                      </Text>
                    )}
                    
                    <Group gap="md">
                      <Group gap="xs">
                        <IconClock size={12} />
                        <Text size="xs" c="dimmed">
                          {task.estimatedHours}h est.
                        </Text>
                      </Group>
                      
                      {task.clientName && (
                        <Text size="xs" c="dimmed">
                          Client: {task.clientName}
                        </Text>
                      )}
                      
                      {task.companyName && (
                        <Text size="xs" c="dimmed">
                          Company: {task.companyName}
                        </Text>
                      )}
                    </Group>
                  </div>
                  
                  <ActionIcon
                    variant="light"
                    color="red"
                    size="sm"
                    onClick={() => handleRemoveTask(task.id)}
                  >
                    <IconTrash size={14} />
                  </ActionIcon>
                </Group>
              </Card>
            ))}
          </Stack>
          
          <Divider />
          
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              {quickTasks.length} task{quickTasks.length !== 1 ? 's' : ''} ready for project manager review
            </Text>
            <Button
              leftSection={<IconSend size={16} />}
              onClick={handleSubmitAll}
              color="green"
              size="sm"
            >
              Submit All to PM
            </Button>
          </Group>
        </Stack>
      )}

      {/* Add Task Modal */}
      <Modal
        opened={opened}
        onClose={close}
        title="Add Task to Parking Lot"
        size="md"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Quickly capture tasks that come up during your day. These will be reviewed and properly scheduled by your project manager.
          </Text>

          <TextInput
            label="Task Title"
            placeholder="Brief description of the task"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            required
          />

          <Textarea
            label="Description"
            placeholder="Additional details about the task (optional)"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            minRows={2}
          />

          <Group grow>
            <Select
              label="Task Type"
              data={taskTypes}
              value={newTask.type}
              onChange={(value) => {
                if (value) {
                  setNewTask({ ...newTask, type: value as QuickTask['type'] });
                }
              }}
            />

            <Select
              label="Priority"
              data={priorities}
              value={newTask.priority}
              onChange={(value) => {
                if (value) {
                  setNewTask({ ...newTask, priority: value as QuickTask['priority'] });
                }
              }}
            />
          </Group>

          <NumberInput
            label="Estimated Hours"
            placeholder="1"
            value={newTask.estimatedHours}
            onChange={(value) => setNewTask({ ...newTask, estimatedHours: Number(value) || 1 })}
            min={0.25}
            max={40}
            step={0.25}
            decimalScale={2}
          />

          <Group grow>
            <TextInput
              label="Client Name"
              placeholder="Client name (optional)"
              value={newTask.clientName}
              onChange={(e) => setNewTask({ ...newTask, clientName: e.target.value })}
            />

            <TextInput
              label="Company Name"
              placeholder="Company name (optional)"
              value={newTask.companyName}
              onChange={(e) => setNewTask({ ...newTask, companyName: e.target.value })}
            />
          </Group>

          <TextInput
            label="Due Date"
            type="date"
            value={newTask.dueDate}
            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="light" onClick={close}>
              Cancel
            </Button>
            <Button onClick={handleAddTask} leftSection={<IconPlus size={16} />}>
              Add to Parking Lot
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Card>
  );
}
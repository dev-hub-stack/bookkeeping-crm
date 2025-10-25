'use client';

import { useState } from 'react';
import { 
  Card, 
  Text, 
  Badge, 
  Group, 
  ActionIcon, 
  Stack, 
  Button,
  Modal,
  TextInput,
  Textarea,
  Select,
  Switch
} from '@mantine/core';
import { 
  IconPlayerPlay, 
  IconPlayerPause, 
  IconCheck, 
  IconPlus,
  IconClock,
  IconCalendar,
  IconUser
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

import { Task as TaskType } from '@/lib/sample-data/types';

interface MobileTaskManagerProps {
  tasks?: TaskType[];
}

export function MobileTaskManager({ tasks = [] }: MobileTaskManagerProps) {
  const [activeTimer, setActiveTimer] = useState<string | null>(null);
  const [createModalOpened, { open: openCreateModal, close: closeCreateModal }] = useDisclosure();
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    estimatedHours: 1,
  });

  const handleStartTimer = (taskId: string) => {
    setActiveTimer(taskId);
  };

  const handleStopTimer = () => {
    setActiveTimer(null);
  };

  const handleCompleteTask = (taskId: string) => {
    // Implementation for completing task
    console.log('Completing task:', taskId);
  };

  const handleCreateTask = () => {
    // Implementation for creating task
    console.log('Creating task:', newTask);
    closeCreateModal();
    setNewTask({ title: '', description: '', priority: 'medium', estimatedHours: 1 });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  return (
    <>
      <div className="space-y-4">
        {/* Quick Actions */}
        <Card padding="md" className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <Group justify="space-between">
            <div>
              <Text size="sm" fw={600}>Quick Actions</Text>
              <Text size="xs" c="dimmed">Tap to get started</Text>
            </div>
            <Button 
              size="xs" 
              leftSection={<IconPlus size={14} />}
              onClick={openCreateModal}
            >
              Add Task
            </Button>
          </Group>
        </Card>     
   {/* Task List */}
        <Stack gap="sm">
          {tasks.map((task) => (
            <Card key={task.id} padding="md" className="border border-gray-200">
              <div className="space-y-3">
                {/* Task Header */}
                <Group justify="space-between" align="flex-start">
                  <div className="flex-1 min-w-0">
                    <Text size="sm" fw={500} className="truncate">
                      {task.title}
                    </Text>
                    <Text size="xs" c="dimmed" className="line-clamp-2">
                      {task.description}
                    </Text>
                  </div>
                  <Badge 
                    size="xs" 
                    color={getPriorityColor(task.priority)}
                    variant="light"
                  >
                    {task.priority}
                  </Badge>
                </Group>

                {/* Task Meta */}
                <Group gap="xs" className="text-xs text-gray-500">
                  <Group gap={4}>
                    <IconClock size={12} />
                    <Text size="xs">{task.estimatedHours}h est.</Text>
                  </Group>
                  <Group gap={4}>
                    <IconCalendar size={12} />
                    <Text size="xs">{task.dueDate.toLocaleDateString()}</Text>
                  </Group>
                  <Group gap={4}>
                    <IconUser size={12} />
                    <Text size="xs">{task.assignedUserId}</Text>
                  </Group>
                </Group>

                {/* Task Actions */}
                <Group justify="space-between">
                  <Group gap="xs">
                    {activeTimer === task.id ? (
                      <ActionIcon 
                        size="sm" 
                        color="red" 
                        variant="light"
                        onClick={handleStopTimer}
                      >
                        <IconPlayerPause size={14} />
                      </ActionIcon>
                    ) : (
                      <ActionIcon 
                        size="sm" 
                        color="blue" 
                        variant="light"
                        onClick={() => handleStartTimer(task.id)}
                      >
                        <IconPlayerPlay size={14} />
                      </ActionIcon>
                    )}
                    
                    <ActionIcon 
                      size="sm" 
                      color="green" 
                      variant="light"
                      onClick={() => handleCompleteTask(task.id)}
                    >
                      <IconCheck size={14} />
                    </ActionIcon>
                  </Group>

                  {activeTimer === task.id && (
                    <Badge color="blue" variant="filled" size="xs">
                      Timer Active
                    </Badge>
                  )}
                </Group>
              </div>
            </Card>
          ))}
        </Stack>
      </div>

      {/* Create Task Modal */}
      <Modal
        opened={createModalOpened}
        onClose={closeCreateModal}
        title="Create New Task"
        size="sm"
        centered
      >
        <Stack gap="md">
          <TextInput
            label="Task Title"
            placeholder="Enter task title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            required
          />
          
          <Textarea
            label="Description"
            placeholder="Enter task description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            rows={3}
          />
          
          <Select
            label="Priority"
            value={newTask.priority}
            onChange={(value) => setNewTask({ ...newTask, priority: value || 'medium' })}
            data={[
              { value: 'high', label: 'High Priority' },
              { value: 'medium', label: 'Medium Priority' },
              { value: 'low', label: 'Low Priority' },
            ]}
          />
          
          <TextInput
            label="Estimated Hours"
            type="number"
            value={newTask.estimatedHours}
            onChange={(e) => setNewTask({ ...newTask, estimatedHours: Number(e.target.value) })}
            min={0.5}
            step={0.5}
          />
          
          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" onClick={closeCreateModal}>
              Cancel
            </Button>
            <Button onClick={handleCreateTask}>
              Create Task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
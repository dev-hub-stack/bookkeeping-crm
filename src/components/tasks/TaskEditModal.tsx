'use client';

import { useEffect } from 'react';
import {
  Modal,
  Button,
  Group,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Switch,
  Stack,
  Grid,
  Checkbox,
  Text,
  ActionIcon,
  Divider
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { DateInput, DateValue } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { IconTrash, IconPlus } from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskEditModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, updates: Partial<Task>) => void;
  task: Task | null;
  users: User[];
  companies: Company[];
}

interface TaskFormData {
  title: string;
  description: string;
  type: Task['type'];
  priority: Task['priority'];
  status: Task['status'];
  companyId: string;
  assignedUserId: string;
  estimatedHours: number;
  actualHours: number;
  dueDate: DateValue;
  startDate: DateValue;
  isRecurring: boolean;
  recurrenceRule?: string;
  checklist: Array<{ id: string; text: string; completed: boolean }>;
}

export function TaskEditModal({ opened, onClose, onSubmit, task, users, companies }: TaskEditModalProps) {
  const form = useForm<TaskFormData>({
    initialValues: {
      title: '',
      description: '',
      type: 'bookkeeping',
      priority: 'medium',
      status: 'not_started',
      companyId: '',
      assignedUserId: '',
      estimatedHours: 1,
      actualHours: 0,
      dueDate: null,
      startDate: null,
      isRecurring: false,
      recurrenceRule: '',
      checklist: []
    },
    validate: {
      title: (value) => (value.length < 3 ? 'Title must be at least 3 characters' : null),
      description: (value) => (value.length < 10 ? 'Description must be at least 10 characters' : null),
      companyId: (value) => (!value ? 'Please select a company' : null),
      assignedUserId: (value) => (!value ? 'Please assign to a user' : null),
      dueDate: (value) => (!value ? 'Please select a due date' : null),
      startDate: (value) => (!value ? 'Please select a start date' : null),
    }
  });

  useEffect(() => {
    if (task) {
      // Parse recurrence rule for display
      let recurrenceType = '';
      let recurrenceInterval = 1;
      if (task.recurrenceRule) {
        const ruleMatch = task.recurrenceRule.match(/FREQ=(\w+)/);
        const intervalMatch = task.recurrenceRule.match(/INTERVAL=(\d+)/);
        if (ruleMatch) recurrenceType = ruleMatch[1].toLowerCase();
        if (intervalMatch) recurrenceInterval = parseInt(intervalMatch[1]);
      }

      // Mock checklist data - in real implementation, this would come from the task
      const mockChecklist = [
        { id: '1', text: 'Review bank statements', completed: false },
        { id: '2', text: 'Categorize transactions', completed: true },
        { id: '3', text: 'Reconcile accounts', completed: false }
      ];

      form.setValues({
        title: task.title,
        description: task.description,
        type: task.type,
        priority: task.priority,
        status: task.status,
        companyId: task.companyId,
        assignedUserId: task.assignedUserId,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        dueDate: task.dueDate,
        startDate: task.startDate,
        isRecurring: task.isRecurring,
        recurrenceRule: task.recurrenceRule || '',
        checklist: mockChecklist
      });
    }
  }, [task, form]);

  const handleSubmit = (values: TaskFormData) => {
    if (!task || !values.dueDate || !values.startDate) return;

    const updates: Partial<Task> = {
      title: values.title,
      description: values.description,
      type: values.type,
      priority: values.priority,
      status: values.status,
      companyId: values.companyId,
      assignedUserId: values.assignedUserId,
      estimatedHours: values.estimatedHours,
      actualHours: values.actualHours,
      dueDate: new Date(values.dueDate),
      startDate: new Date(values.startDate),
      isRecurring: values.isRecurring,
      recurrenceRule: values.recurrenceRule
    };

    onSubmit(task.id, updates);
    onClose();
    
    notifications.show({
      title: 'Task Updated',
      message: 'Task has been updated successfully',
      color: 'green'
    });
  };

  const addChecklistItem = () => {
    const newItem = {
      id: Date.now().toString(),
      text: '',
      completed: false
    };
    form.setFieldValue('checklist', [...form.values.checklist, newItem]);
  };

  const updateChecklistItem = (index: number, field: 'text' | 'completed', value: string | boolean) => {
    const newChecklist = [...form.values.checklist];
    newChecklist[index] = { ...newChecklist[index], [field]: value };
    form.setFieldValue('checklist', newChecklist);
  };

  const removeChecklistItem = (index: number) => {
    const newChecklist = [...form.values.checklist];
    newChecklist.splice(index, 1);
    form.setFieldValue('checklist', newChecklist);
  };

  if (!task) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Edit Task"
      size="xl"
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            label="Task Title"
            placeholder="Enter task title"
            required
            {...form.getInputProps('title')}
          />

          <Textarea
            label="Description"
            placeholder="Describe the task"
            required
            minRows={3}
            {...form.getInputProps('description')}
          />

          <Grid>
            <Grid.Col span={6}>
              <Select
                label="Task Type"
                required
                data={[
                  { value: 'bookkeeping', label: 'Bookkeeping' },
                  { value: 'tax_prep', label: 'Tax Preparation' },
                  { value: 'payroll', label: 'Payroll' },
                  { value: 'cleanup', label: 'Cleanup' },
                  { value: 'setup', label: 'Setup' },
                  { value: 'consultation', label: 'Consultation' }
                ]}
                {...form.getInputProps('type')}
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <Select
                label="Priority"
                required
                data={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' }
                ]}
                {...form.getInputProps('priority')}
              />
            </Grid.Col>
          </Grid>

          <Grid>
            <Grid.Col span={6}>
              <Select
                label="Status"
                required
                data={[
                  { value: 'not_started', label: 'Not Started' },
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'pending_client', label: 'Pending Client' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'cancelled', label: 'Cancelled' }
                ]}
                {...form.getInputProps('status')}
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <Select
                label="Company"
                placeholder="Select company"
                required
                data={companies.map(company => ({
                  value: company.id,
                  label: company.name
                }))}
                {...form.getInputProps('companyId')}
              />
            </Grid.Col>
          </Grid>

          <Select
            label="Assigned To"
            placeholder="Select assignee"
            required
            data={users.filter(u => u.role === 'bookkeeper').map(user => ({
              value: user.id,
              label: `${user.firstName} ${user.lastName}`
            }))}
            {...form.getInputProps('assignedUserId')}
          />

          <Grid>
            <Grid.Col span={4}>
              <NumberInput
                label="Estimated Hours"
                placeholder="Enter estimated hours"
                min={0.25}
                max={100}
                step={0.25}
                {...form.getInputProps('estimatedHours')}
              />
            </Grid.Col>

            <Grid.Col span={4}>
              <NumberInput
                label="Actual Hours"
                placeholder="Enter actual hours"
                min={0}
                max={100}
                step={0.25}
                {...form.getInputProps('actualHours')}
              />
            </Grid.Col>

            <Grid.Col span={4}>
              <Text size="sm" fw={500} mb="xs">Progress</Text>
              <Text size="sm" c="dimmed">
                {form.values.actualHours} / {form.values.estimatedHours} hours
                {form.values.estimatedHours > 0 && (
                  <span> ({Math.round((form.values.actualHours / form.values.estimatedHours) * 100)}%)</span>
                )}
              </Text>
            </Grid.Col>
          </Grid>

          <Grid>
            <Grid.Col span={6}>
              <DateInput
                label="Start Date"
                placeholder="Select start date"
                required
                {...form.getInputProps('startDate')}
              />
            </Grid.Col>

            <Grid.Col span={6}>
              <DateInput
                label="Due Date"
                placeholder="Select due date"
                required
                {...form.getInputProps('dueDate')}
              />
            </Grid.Col>
          </Grid>

          <Switch
            label="Recurring Task"
            description="This is a recurring task with automatic scheduling"
            {...form.getInputProps('isRecurring', { type: 'checkbox' })}
          />

          <Divider />

          {/* Task Checklist */}
          <div>
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={500}>Task Checklist</Text>
              <ActionIcon variant="light" onClick={addChecklistItem}>
                <IconPlus size={16} />
              </ActionIcon>
            </Group>

            <Stack gap="xs">
              {form.values.checklist.map((item, index) => (
                <Group key={item.id} gap="xs">
                  <Checkbox
                    checked={item.completed}
                    onChange={(e) => updateChecklistItem(index, 'completed', e.currentTarget.checked)}
                  />
                  <TextInput
                    placeholder="Checklist item"
                    value={item.text}
                    onChange={(e) => updateChecklistItem(index, 'text', e.currentTarget.value)}
                    style={{ flex: 1 }}
                  />
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={() => removeChecklistItem(index)}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              ))}
              
              {form.values.checklist.length === 0 && (
                <Text size="sm" c="dimmed" ta="center" py="md">
                  No checklist items. Click the + button to add items.
                </Text>
              )}
            </Stack>
          </div>
        </Stack>

        <Group justify="flex-end" mt="xl">
          <Button variant="light" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Update Task</Button>
        </Group>
      </form>
    </Modal>
  );
}
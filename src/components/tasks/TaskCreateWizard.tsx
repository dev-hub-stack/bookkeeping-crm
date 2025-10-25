'use client';

import { useState } from 'react';
import {
  Modal,
  Stepper,
  Button,
  Group,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Switch,
  Stack,
  Text,
  Badge,
  Card,
  Grid,
  MultiSelect,
  Checkbox
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { DateInput, DateValue } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskCreateWizardProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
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
  dueDate: DateValue;
  startDate: DateValue;
  isRecurring: boolean;
  recurrenceRule?: string;
  recurrenceType?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  recurrenceInterval?: number;
  recurrenceEndDate?: DateValue;
  dependencies: string[];
  checklist: string[];
}

const taskTemplates = [
  {
    id: 'monthly-bookkeeping',
    name: 'Monthly Bookkeeping',
    description: 'Standard monthly bookkeeping workflow',
    type: 'bookkeeping' as const,
    estimatedHours: 8,
    checklist: [
      'Review bank statements',
      'Categorize transactions',
      'Reconcile accounts',
      'Generate financial reports',
      'Review with client'
    ]
  },
  {
    id: 'quarterly-tax-prep',
    name: 'Quarterly Tax Preparation',
    description: 'Quarterly tax filing preparation',
    type: 'tax_prep' as const,
    estimatedHours: 12,
    checklist: [
      'Gather tax documents',
      'Review quarterly financials',
      'Calculate estimated taxes',
      'Prepare tax forms',
      'Submit filings'
    ]
  },
  {
    id: 'payroll-processing',
    name: 'Payroll Processing',
    description: 'Bi-weekly payroll processing',
    type: 'payroll' as const,
    estimatedHours: 4,
    checklist: [
      'Review timesheets',
      'Calculate payroll',
      'Process payments',
      'Generate pay stubs',
      'File payroll taxes'
    ]
  },
  {
    id: 'cleanup-project',
    name: 'Books Cleanup',
    description: 'Clean up and organize client books',
    type: 'cleanup' as const,
    estimatedHours: 20,
    checklist: [
      'Review historical transactions',
      'Identify and fix errors',
      'Reorganize chart of accounts',
      'Reconcile all accounts',
      'Document changes made'
    ]
  }
];

export function TaskCreateWizard({ opened, onClose, onSubmit, users, companies }: TaskCreateWizardProps) {
  const [active, setActive] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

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
      dueDate: null,
      startDate: null,
      isRecurring: false,
      recurrenceType: 'monthly',
      recurrenceInterval: 1,
      recurrenceEndDate: null,
      dependencies: [],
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

  const handleTemplateSelect = (templateId: string) => {
    const template = taskTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      form.setValues({
        ...form.values,
        title: template.name,
        description: template.description,
        type: template.type,
        estimatedHours: template.estimatedHours,
        checklist: template.checklist
      });
    }
  };

  const handleSubmit = (values: TaskFormData) => {
    if (!values.dueDate || !values.startDate) return;

    let recurrenceRule: string | undefined;
    if (values.isRecurring && values.recurrenceType) {
      const freq = values.recurrenceType.toUpperCase();
      const interval = values.recurrenceInterval || 1;
      recurrenceRule = `FREQ=${freq};INTERVAL=${interval}`;
      
      if (values.recurrenceEndDate) {
        const endDate = dayjs(values.recurrenceEndDate).format('YYYYMMDD');
        recurrenceRule += `;UNTIL=${endDate}`;
      }
    }

    const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
      title: values.title,
      description: values.description,
      type: values.type,
      priority: values.priority,
      status: values.status,
      companyId: values.companyId,
      assignedUserId: values.assignedUserId,
      estimatedHours: values.estimatedHours,
      actualHours: 0,
      dueDate: new Date(values.dueDate),
      startDate: new Date(values.startDate),
      isRecurring: values.isRecurring,
      recurrenceRule
    };

    onSubmit(taskData);
    form.reset();
    setActive(0);
    setSelectedTemplate(null);
    onClose();
    
    notifications.show({
      title: 'Task Created',
      message: 'Task has been created successfully',
      color: 'green'
    });
  };

  const nextStep = () => {
    if (active === 0) {
      // Validate basic info
      const errors = form.validate();
      if (errors.hasErrors) return;
    }
    setActive((current) => (current < 3 ? current + 1 : current));
  };

  const prevStep = () => setActive((current) => (current > 0 ? current - 1 : current));

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Create New Task"
      size="xl"
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stepper active={active} onStepClick={setActive} breakpoint="sm">
          {/* Step 1: Template Selection */}
          <Stepper.Step label="Template" description="Choose a template">
            <Stack>
              <Text size="sm" c="dimmed">
                Select a template to get started quickly, or skip to create a custom task.
              </Text>
              
              <Grid>
                {taskTemplates.map((template) => (
                  <Grid.Col key={template.id} span={6}>
                    <Card
                      padding="md"
                      withBorder
                      style={{
                        cursor: 'pointer',
                        borderColor: selectedTemplate === template.id ? 'var(--mantine-color-blue-6)' : undefined
                      }}
                      onClick={() => handleTemplateSelect(template.id)}
                    >
                      <Stack gap="xs">
                        <Group justify="space-between">
                          <Text fw={500}>{template.name}</Text>
                          <Badge color="blue" variant="light">
                            {template.type.replace('_', ' ')}
                          </Badge>
                        </Group>
                        <Text size="sm" c="dimmed">
                          {template.description}
                        </Text>
                        <Text size="xs" c="dimmed">
                          Est. {template.estimatedHours} hours
                        </Text>
                      </Stack>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            </Stack>
          </Stepper.Step>

          {/* Step 2: Basic Information */}
          <Stepper.Step label="Basic Info" description="Task details">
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

                <Grid.Col span={6}>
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
                </Grid.Col>
              </Grid>

              <NumberInput
                label="Estimated Hours"
                placeholder="Enter estimated hours"
                min={0.25}
                max={100}
                step={0.25}
                {...form.getInputProps('estimatedHours')}
              />
            </Stack>
          </Stepper.Step>

          {/* Step 3: Scheduling */}
          <Stepper.Step label="Schedule" description="Dates and recurrence">
            <Stack>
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
                description="Create a recurring task with automatic scheduling"
                {...form.getInputProps('isRecurring', { type: 'checkbox' })}
              />

              {form.values.isRecurring && (
                <Stack>
                  <Grid>
                    <Grid.Col span={6}>
                      <Select
                        label="Recurrence Type"
                        data={[
                          { value: 'daily', label: 'Daily' },
                          { value: 'weekly', label: 'Weekly' },
                          { value: 'monthly', label: 'Monthly' },
                          { value: 'quarterly', label: 'Quarterly' },
                          { value: 'yearly', label: 'Yearly' }
                        ]}
                        {...form.getInputProps('recurrenceType')}
                      />
                    </Grid.Col>

                    <Grid.Col span={6}>
                      <NumberInput
                        label="Every"
                        description="Repeat every X periods"
                        min={1}
                        max={12}
                        {...form.getInputProps('recurrenceInterval')}
                      />
                    </Grid.Col>
                  </Grid>

                  <DateInput
                    label="End Date (Optional)"
                    placeholder="Select end date for recurrence"
                    {...form.getInputProps('recurrenceEndDate')}
                  />
                </Stack>
              )}
            </Stack>
          </Stepper.Step>

          {/* Step 4: Additional Details */}
          <Stepper.Step label="Details" description="Checklist and dependencies">
            <Stack>
              <div>
                <Text size="sm" fw={500} mb="xs">Task Checklist</Text>
                <Stack gap="xs">
                  {form.values.checklist.map((item, index) => (
                    <Group key={index} gap="xs">
                      <Checkbox disabled checked={false} />
                      <Text size="sm" style={{ flex: 1 }}>{item}</Text>
                      <Button
                        size="xs"
                        variant="subtle"
                        color="red"
                        onClick={() => {
                          const newChecklist = [...form.values.checklist];
                          newChecklist.splice(index, 1);
                          form.setFieldValue('checklist', newChecklist);
                        }}
                      >
                        Remove
                      </Button>
                    </Group>
                  ))}
                  <TextInput
                    placeholder="Add checklist item"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                        form.setFieldValue('checklist', [
                          ...form.values.checklist,
                          e.currentTarget.value.trim()
                        ]);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </Stack>
              </div>

              <MultiSelect
                label="Dependencies"
                description="Select tasks that must be completed before this task"
                placeholder="Search for tasks"
                data={[]} // TODO: Add existing tasks
                {...form.getInputProps('dependencies')}
              />
            </Stack>
          </Stepper.Step>
        </Stepper>

        <Group justify="space-between" mt="xl">
          <Button variant="default" onClick={prevStep} disabled={active === 0}>
            Back
          </Button>
          
          <Group>
            <Button variant="light" onClick={onClose}>
              Cancel
            </Button>
            
            {active < 3 ? (
              <Button onClick={nextStep}>Next step</Button>
            ) : (
              <Button type="submit">Create Task</Button>
            )}
          </Group>
        </Group>
      </form>
    </Modal>
  );
}
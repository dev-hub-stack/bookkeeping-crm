'use client';

import { useState } from 'react';
import {
  Modal,
  Stack,
  Text,
  Grid,
  Card,
  Badge,
  Button,
  Group,
  ActionIcon,
  Menu,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Checkbox
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { 
  IconTemplate, 
  IconDots, 
  IconEdit, 
  IconTrash, 
  IconCopy,
  IconPlus
} from '@tabler/icons-react';
import { Task } from '@/lib/sample-data/types';

interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  type: Task['type'];
  priority: Task['priority'];
  estimatedHours: number;
  checklist: string[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface TaskTemplatesProps {
  opened: boolean;
  onClose: () => void;
  onSelectTemplate: (template: TaskTemplate) => void;
}

// Mock templates data
const mockTemplates: TaskTemplate[] = [
  {
    id: 'template-1',
    name: 'Monthly Bookkeeping',
    description: 'Standard monthly bookkeeping workflow for recurring clients',
    type: 'bookkeeping',
    priority: 'medium',
    estimatedHours: 8,
    checklist: [
      'Download and review bank statements',
      'Import transactions into accounting software',
      'Categorize all transactions',
      'Reconcile bank accounts',
      'Review credit card statements',
      'Reconcile credit card accounts',
      'Generate profit & loss statement',
      'Generate balance sheet',
      'Review financial reports with client',
      'Send monthly reports to client'
    ],
    isDefault: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'template-2',
    name: 'Quarterly Tax Preparation',
    description: 'Quarterly tax filing preparation and submission',
    type: 'tax_prep',
    priority: 'high',
    estimatedHours: 12,
    checklist: [
      'Gather all quarterly financial documents',
      'Review profit & loss for the quarter',
      'Calculate quarterly estimated tax payments',
      'Prepare Form 941 (if applicable)',
      'Prepare state quarterly returns',
      'Review tax calculations with client',
      'Submit federal quarterly return',
      'Submit state quarterly returns',
      'Schedule estimated tax payments',
      'Update client tax calendar'
    ],
    isDefault: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'template-3',
    name: 'Payroll Processing',
    description: 'Bi-weekly payroll processing and tax filings',
    type: 'payroll',
    priority: 'high',
    estimatedHours: 4,
    checklist: [
      'Collect employee timesheets',
      'Review and approve overtime hours',
      'Calculate gross pay and deductions',
      'Process payroll in system',
      'Generate pay stubs',
      'Submit direct deposits',
      'Calculate payroll taxes',
      'File payroll tax returns',
      'Update payroll records',
      'Send payroll summary to client'
    ],
    isDefault: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'template-4',
    name: 'Year-End Books Cleanup',
    description: 'Comprehensive year-end cleanup and preparation',
    type: 'cleanup',
    priority: 'high',
    estimatedHours: 24,
    checklist: [
      'Review entire year of transactions',
      'Identify and correct misclassified entries',
      'Reconcile all accounts for the year',
      'Review and adjust depreciation schedules',
      'Prepare year-end adjusting entries',
      'Generate final year-end reports',
      'Prepare tax organizer for CPA',
      'Archive previous year documents',
      'Set up new year chart of accounts',
      'Document all changes made'
    ],
    isDefault: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'template-5',
    name: 'New Client Setup',
    description: 'Initial setup for new bookkeeping clients',
    type: 'setup',
    priority: 'medium',
    estimatedHours: 16,
    checklist: [
      'Conduct initial client interview',
      'Set up chart of accounts',
      'Connect bank and credit card feeds',
      'Import historical transactions (if needed)',
      'Set up recurring transactions',
      'Configure client preferences',
      'Create client folder structure',
      'Set up recurring task schedule',
      'Train client on portal access',
      'Schedule first monthly review'
    ],
    isDefault: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'template-6',
    name: 'Financial Consultation',
    description: 'Strategic financial consultation and planning session',
    type: 'consultation',
    priority: 'medium',
    estimatedHours: 3,
    checklist: [
      'Review current financial position',
      'Analyze cash flow trends',
      'Identify cost-saving opportunities',
      'Discuss growth strategies',
      'Review tax planning opportunities',
      'Prepare consultation summary',
      'Provide actionable recommendations',
      'Schedule follow-up meeting'
    ],
    isDefault: false,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  }
];

interface TemplateFormData {
  name: string;
  description: string;
  type: Task['type'];
  priority: Task['priority'];
  estimatedHours: number;
  checklist: string[];
}

export function TaskTemplates({ opened, onClose, onSelectTemplate }: TaskTemplatesProps) {
  const [templates, setTemplates] = useState<TaskTemplate[]>(mockTemplates);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);

  const form = useForm<TemplateFormData>({
    initialValues: {
      name: '',
      description: '',
      type: 'bookkeeping',
      priority: 'medium',
      estimatedHours: 1,
      checklist: []
    },
    validate: {
      name: (value) => (value.length < 3 ? 'Name must be at least 3 characters' : null),
      description: (value) => (value.length < 10 ? 'Description must be at least 10 characters' : null),
    }
  });

  const handleCreateTemplate = (values: TemplateFormData) => {
    const newTemplate: TaskTemplate = {
      id: `template-${Date.now()}`,
      name: values.name,
      description: values.description,
      type: values.type,
      priority: values.priority,
      estimatedHours: values.estimatedHours,
      checklist: values.checklist,
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setTemplates(prev => [...prev, newTemplate]);
    setShowCreateForm(false);
    form.reset();
    
    notifications.show({
      title: 'Template Created',
      message: 'Task template has been created successfully',
      color: 'green'
    });
  };

  const handleEditTemplate = (template: TaskTemplate) => {
    setEditingTemplate(template);
    form.setValues({
      name: template.name,
      description: template.description,
      type: template.type,
      priority: template.priority,
      estimatedHours: template.estimatedHours,
      checklist: template.checklist
    });
    setShowCreateForm(true);
  };

  const handleUpdateTemplate = (values: TemplateFormData) => {
    if (!editingTemplate) return;

    const updatedTemplate: TaskTemplate = {
      ...editingTemplate,
      name: values.name,
      description: values.description,
      type: values.type,
      priority: values.priority,
      estimatedHours: values.estimatedHours,
      checklist: values.checklist,
      updatedAt: new Date()
    };

    setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? updatedTemplate : t));
    setShowCreateForm(false);
    setEditingTemplate(null);
    form.reset();
    
    notifications.show({
      title: 'Template Updated',
      message: 'Task template has been updated successfully',
      color: 'blue'
    });
  };

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    notifications.show({
      title: 'Template Deleted',
      message: 'Task template has been deleted',
      color: 'red'
    });
  };

  const handleDuplicateTemplate = (template: TaskTemplate) => {
    const duplicatedTemplate: TaskTemplate = {
      ...template,
      id: `template-${Date.now()}`,
      name: `${template.name} (Copy)`,
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setTemplates(prev => [...prev, duplicatedTemplate]);
    notifications.show({
      title: 'Template Duplicated',
      message: 'Task template has been duplicated',
      color: 'blue'
    });
  };

  const addChecklistItem = () => {
    form.setFieldValue('checklist', [...form.values.checklist, '']);
  };

  const updateChecklistItem = (index: number, value: string) => {
    const newChecklist = [...form.values.checklist];
    newChecklist[index] = value;
    form.setFieldValue('checklist', newChecklist);
  };

  const removeChecklistItem = (index: number) => {
    const newChecklist = [...form.values.checklist];
    newChecklist.splice(index, 1);
    form.setFieldValue('checklist', newChecklist);
  };

  const typeColors = {
    bookkeeping: 'blue',
    tax_prep: 'green',
    payroll: 'purple',
    cleanup: 'orange',
    setup: 'teal',
    consultation: 'pink'
  };

  const priorityColors = {
    low: 'gray',
    medium: 'blue',
    high: 'orange',
    urgent: 'red'
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title="Task Templates"
        size="xl"
        centered
      >
        <Stack>
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Select a template to create a new task, or manage your templates.
            </Text>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => setShowCreateForm(true)}
            >
              Create Template
            </Button>
          </Group>

          <Grid>
            {templates.map((template) => (
              <Grid.Col key={template.id} span={6}>
                <Card
                  padding="md"
                  withBorder
                  style={{ height: '100%', cursor: 'pointer' }}
                  onClick={() => onSelectTemplate(template)}
                >
                  <Stack gap="xs" style={{ height: '100%' }}>
                    <Group justify="space-between">
                      <Text fw={500} lineClamp={1}>
                        {template.name}
                      </Text>
                      <Menu>
                        <Menu.Target>
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item
                            leftSection={<IconEdit size={14} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTemplate(template);
                            }}
                          >
                            Edit
                          </Menu.Item>
                          <Menu.Item
                            leftSection={<IconCopy size={14} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDuplicateTemplate(template);
                            }}
                          >
                            Duplicate
                          </Menu.Item>
                          {!template.isDefault && (
                            <Menu.Item
                              leftSection={<IconTrash size={14} />}
                              color="red"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTemplate(template.id);
                              }}
                            >
                              Delete
                            </Menu.Item>
                          )}
                        </Menu.Dropdown>
                      </Menu>
                    </Group>

                    <Group gap="xs">
                      <Badge color={typeColors[template.type]} variant="light">
                        {template.type.replace('_', ' ')}
                      </Badge>
                      <Badge color={priorityColors[template.priority]} size="sm">
                        {template.priority}
                      </Badge>
                      {template.isDefault && (
                        <Badge color="gray" size="sm" variant="outline">
                          Default
                        </Badge>
                      )}
                    </Group>

                    <Text size="sm" c="dimmed" lineClamp={2} style={{ flex: 1 }}>
                      {template.description}
                    </Text>

                    <Group justify="space-between" mt="auto">
                      <Text size="xs" c="dimmed">
                        {template.estimatedHours} hours
                      </Text>
                      <Text size="xs" c="dimmed">
                        {template.checklist.length} items
                      </Text>
                    </Group>
                  </Stack>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        </Stack>
      </Modal>

      {/* Create/Edit Template Modal */}
      <Modal
        opened={showCreateForm}
        onClose={() => {
          setShowCreateForm(false);
          setEditingTemplate(null);
          form.reset();
        }}
        title={editingTemplate ? 'Edit Template' : 'Create Template'}
        size="lg"
        centered
      >
        <form onSubmit={form.onSubmit(editingTemplate ? handleUpdateTemplate : handleCreateTemplate)}>
          <Stack>
            <TextInput
              label="Template Name"
              placeholder="Enter template name"
              required
              {...form.getInputProps('name')}
            />

            <Textarea
              label="Description"
              placeholder="Describe this template"
              required
              minRows={2}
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
                  label="Default Priority"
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

            <NumberInput
              label="Estimated Hours"
              placeholder="Enter estimated hours"
              min={0.25}
              max={100}
              step={0.25}
              {...form.getInputProps('estimatedHours')}
            />

            <div>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={500}>Checklist Items</Text>
                <Button size="xs" variant="light" onClick={addChecklistItem}>
                  Add Item
                </Button>
              </Group>

              <Stack gap="xs">
                {form.values.checklist.map((item, index) => (
                  <Group key={index} gap="xs">
                    <Checkbox disabled />
                    <TextInput
                      placeholder="Checklist item"
                      value={item}
                      onChange={(e) => updateChecklistItem(index, e.currentTarget.value)}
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
                    No checklist items. Click "Add Item" to add checklist items.
                  </Text>
                )}
              </Stack>
            </div>
          </Stack>

          <Group justify="flex-end" mt="xl">
            <Button
              variant="light"
              onClick={() => {
                setShowCreateForm(false);
                setEditingTemplate(null);
                form.reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingTemplate ? 'Update Template' : 'Create Template'}
            </Button>
          </Group>
        </form>
      </Modal>
    </>
  );
}
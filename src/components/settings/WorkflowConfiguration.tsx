'use client';

import { useState } from 'react';
import {
  Card,
  Title,
  Text,
  TextInput,
  Textarea,
  Select,
  NumberInput,
  Button,
  Group,
  Stack,
  Table,
  Badge,
  ActionIcon,
  Modal,
  Switch,
  Tabs,
  Grid,
  Alert,
  MultiSelect,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconClock,
  IconAlertTriangle,
  IconCheck,
  IconSettings,
  IconTemplate,

} from '@tabler/icons-react';

interface TaskType {
  id: string;
  name: string;
  category: string;
  defaultPriority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedHours: number;
  isRecurring: boolean;
  description: string;
  isActive: boolean;
}

interface PriorityRule {
  id: string;
  name: string;
  taskType: string;
  conditions: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isActive: boolean;
}

interface SLARule {
  id: string;
  name: string;
  taskType: string;
  leadTimeHours: number;
  warningThresholdHours: number;
  escalationPolicy: 'notify' | 'reassign' | 'escalate';
  escalationTo: string;
  isActive: boolean;
}

interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  taskType: string;
  estimatedHours: number;
  checklist: string[];
  isActive: boolean;
  usageCount: number;
}

// Mock data
const mockTaskTypes: TaskType[] = [
  {
    id: '1',
    name: 'Monthly Bookkeeping',
    category: 'Recurring',
    defaultPriority: 'medium',
    estimatedHours: 8,
    isRecurring: true,
    description: 'Monthly bookkeeping and reconciliation',
    isActive: true
  },
  {
    id: '2',
    name: 'Tax Preparation',
    category: 'Tax',
    defaultPriority: 'high',
    estimatedHours: 12,
    isRecurring: false,
    description: 'Annual tax return preparation',
    isActive: true
  },
  {
    id: '3',
    name: 'Payroll Processing',
    category: 'Payroll',
    defaultPriority: 'urgent',
    estimatedHours: 4,
    isRecurring: true,
    description: 'Bi-weekly payroll processing',
    isActive: true
  }
];

const mockPriorityRules: PriorityRule[] = [
  {
    id: '1',
    name: 'Payroll Deadline Rule',
    taskType: 'Payroll Processing',
    conditions: ['Due within 2 days', 'Client has employees'],
    priority: 'urgent',
    isActive: true
  },
  {
    id: '2',
    name: 'Tax Season Priority',
    taskType: 'Tax Preparation',
    conditions: ['Due date between Jan 1 - Apr 15', 'Client type: Individual'],
    priority: 'high',
    isActive: true
  }
];

const mockSLARules: SLARule[] = [
  {
    id: '1',
    name: 'Payroll SLA',
    taskType: 'Payroll Processing',
    leadTimeHours: 48,
    warningThresholdHours: 24,
    escalationPolicy: 'escalate',
    escalationTo: 'Manager',
    isActive: true
  },
  {
    id: '2',
    name: 'Monthly Bookkeeping SLA',
    taskType: 'Monthly Bookkeeping',
    leadTimeHours: 120,
    warningThresholdHours: 48,
    escalationPolicy: 'notify',
    escalationTo: 'Assigned User',
    isActive: true
  }
];

const mockTaskTemplates: TaskTemplate[] = [
  {
    id: '1',
    name: 'Monthly Close Checklist',
    description: 'Standard monthly closing procedures',
    taskType: 'Monthly Bookkeeping',
    estimatedHours: 8,
    checklist: [
      'Review bank reconciliations',
      'Post journal entries',
      'Review accounts receivable',
      'Review accounts payable',
      'Generate financial statements'
    ],
    isActive: true,
    usageCount: 45
  },
  {
    id: '2',
    name: 'New Client Setup',
    description: 'Onboarding checklist for new clients',
    taskType: 'Setup',
    estimatedHours: 6,
    checklist: [
      'Collect client documents',
      'Set up chart of accounts',
      'Configure recurring tasks',
      'Schedule initial meeting',
      'Create client portal access'
    ],
    isActive: true,
    usageCount: 12
  }
];

export function WorkflowConfiguration() {
  const [activeTab, setActiveTab] = useState<string | null>('task-types');
  const [taskTypes, setTaskTypes] = useState<TaskType[]>(mockTaskTypes);
  const [priorityRules, setPriorityRules] = useState<PriorityRule[]>(mockPriorityRules);
  const [slaRules, setSLARules] = useState<SLARule[]>(mockSLARules);
  const [taskTemplates, setTaskTemplates] = useState<TaskTemplate[]>(mockTaskTemplates);
  const [loading, setLoading] = useState(false);

  // Modals
  const [taskTypeOpened, { open: openTaskType, close: closeTaskType }] = useDisclosure(false);
  const [priorityRuleOpened, { open: openPriorityRule, close: closePriorityRule }] = useDisclosure(false);
  const [slaRuleOpened, { open: openSLARule, close: closeSLARule }] = useDisclosure(false);
  const [templateOpened, { open: openTemplate, close: closeTemplate }] = useDisclosure(false);

  // Forms
  const taskTypeForm = useForm<Omit<TaskType, 'id'>>({
    initialValues: {
      name: '',
      category: '',
      defaultPriority: 'medium',
      estimatedHours: 1,
      isRecurring: false,
      description: '',
      isActive: true
    }
  });

  const priorityRuleForm = useForm<Omit<PriorityRule, 'id'>>({
    initialValues: {
      name: '',
      taskType: '',
      conditions: [],
      priority: 'medium',
      isActive: true
    }
  });

  const slaRuleForm = useForm<Omit<SLARule, 'id'>>({
    initialValues: {
      name: '',
      taskType: '',
      leadTimeHours: 24,
      warningThresholdHours: 12,
      escalationPolicy: 'notify',
      escalationTo: '',
      isActive: true
    }
  });

  const templateForm = useForm<Omit<TaskTemplate, 'id' | 'usageCount'>>({
    initialValues: {
      name: '',
      description: '',
      taskType: '',
      estimatedHours: 1,
      checklist: [],
      isActive: true
    }
  });

  const handleAddTaskType = async (values: Omit<TaskType, 'id'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newTaskType: TaskType = {
        ...values,
        id: Date.now().toString()
      };
      
      setTaskTypes(prev => [...prev, newTaskType]);
      taskTypeForm.reset();
      closeTaskType();
      
      notifications.show({
        title: 'Task Type Added',
        message: `${values.name} has been added`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to add task type',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPriorityRule = async (values: Omit<PriorityRule, 'id'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRule: PriorityRule = {
        ...values,
        id: Date.now().toString()
      };
      
      setPriorityRules(prev => [...prev, newRule]);
      priorityRuleForm.reset();
      closePriorityRule();
      
      notifications.show({
        title: 'Priority Rule Added',
        message: `${values.name} has been added`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to add priority rule',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSLARule = async (values: Omit<SLARule, 'id'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newRule: SLARule = {
        ...values,
        id: Date.now().toString()
      };
      
      setSLARules(prev => [...prev, newRule]);
      slaRuleForm.reset();
      closeSLARule();
      
      notifications.show({
        title: 'SLA Rule Added',
        message: `${values.name} has been added`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to add SLA rule',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddTemplate = async (values: Omit<TaskTemplate, 'id' | 'usageCount'>) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newTemplate: TaskTemplate = {
        ...values,
        id: Date.now().toString(),
        usageCount: 0
      };
      
      setTaskTemplates(prev => [...prev, newTemplate]);
      templateForm.reset();
      closeTemplate();
      
      notifications.show({
        title: 'Template Added',
        message: `${values.name} has been added`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to add template',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = {
    low: 'blue',
    medium: 'yellow',
    high: 'orange',
    urgent: 'red'
  };

  return (
    <Stack gap="lg">
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="task-types" leftSection={<IconSettings size={16} />}>
            Task Types
          </Tabs.Tab>
          <Tabs.Tab value="priority-rules" leftSection={<IconAlertTriangle size={16} />}>
            Priority Rules
          </Tabs.Tab>
          <Tabs.Tab value="sla-rules" leftSection={<IconClock size={16} />}>
            SLA Rules
          </Tabs.Tab>
          <Tabs.Tab value="templates" leftSection={<IconTemplate size={16} />}>
            Task Templates
          </Tabs.Tab>
        </Tabs.List>

        {/* Task Types Tab */}
        <Tabs.Panel value="task-types" pt="lg">
          <Card withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Title order={3}>Task Types</Title>
                <Text size="sm" c="dimmed">
                  Configure task types and their default settings
                </Text>
              </div>
              <Button leftSection={<IconPlus size={16} />} onClick={openTaskType}>
                Add Task Type
              </Button>
            </Group>

            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Category</Table.Th>
                  <Table.Th>Default Priority</Table.Th>
                  <Table.Th>Est. Hours</Table.Th>
                  <Table.Th>Recurring</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {taskTypes.map((taskType) => (
                  <Table.Tr key={taskType.id}>
                    <Table.Td>
                      <div>
                        <Text size="sm" fw={500}>{taskType.name}</Text>
                        <Text size="xs" c="dimmed">{taskType.description}</Text>
                      </div>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light">{taskType.category}</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={priorityColors[taskType.defaultPriority]} variant="light">
                        {taskType.defaultPriority}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{taskType.estimatedHours}h</Table.Td>
                    <Table.Td>
                      <Badge color={taskType.isRecurring ? 'green' : 'gray'} variant="light">
                        {taskType.isRecurring ? 'Yes' : 'No'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={taskType.isActive ? 'green' : 'gray'} variant="light">
                        {taskType.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon variant="subtle" color="blue">
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" color="red">
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>

        {/* Priority Rules Tab */}
        <Tabs.Panel value="priority-rules" pt="lg">
          <Card withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Title order={3}>Priority Rules</Title>
                <Text size="sm" c="dimmed">
                  Configure automatic priority assignment rules
                </Text>
              </div>
              <Button leftSection={<IconPlus size={16} />} onClick={openPriorityRule}>
                Add Priority Rule
              </Button>
            </Group>

            <Alert icon={<IconAlertTriangle size={16} />} color="blue" mb="md">
              Priority rules are evaluated in order. The first matching rule will set the task priority.
            </Alert>

            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Rule Name</Table.Th>
                  <Table.Th>Task Type</Table.Th>
                  <Table.Th>Conditions</Table.Th>
                  <Table.Th>Priority</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {priorityRules.map((rule) => (
                  <Table.Tr key={rule.id}>
                    <Table.Td>
                      <Text size="sm" fw={500}>{rule.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light">{rule.taskType}</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Stack gap="xs">
                        {rule.conditions.map((condition, index) => (
                          <Text key={index} size="xs" c="dimmed">
                            • {condition}
                          </Text>
                        ))}
                      </Stack>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={priorityColors[rule.priority]} variant="light">
                        {rule.priority}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={rule.isActive ? 'green' : 'gray'} variant="light">
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon variant="subtle" color="blue">
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" color="red">
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>

        {/* SLA Rules Tab */}
        <Tabs.Panel value="sla-rules" pt="lg">
          <Card withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Title order={3}>SLA Rules</Title>
                <Text size="sm" c="dimmed">
                  Configure service level agreements and escalation policies
                </Text>
              </div>
              <Button leftSection={<IconPlus size={16} />} onClick={openSLARule}>
                Add SLA Rule
              </Button>
            </Group>

            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Rule Name</Table.Th>
                  <Table.Th>Task Type</Table.Th>
                  <Table.Th>Lead Time</Table.Th>
                  <Table.Th>Warning</Table.Th>
                  <Table.Th>Escalation</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {slaRules.map((rule) => (
                  <Table.Tr key={rule.id}>
                    <Table.Td>
                      <Text size="sm" fw={500}>{rule.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light">{rule.taskType}</Badge>
                    </Table.Td>
                    <Table.Td>{rule.leadTimeHours}h</Table.Td>
                    <Table.Td>{rule.warningThresholdHours}h</Table.Td>
                    <Table.Td>
                      <div>
                        <Text size="sm">{rule.escalationPolicy}</Text>
                        <Text size="xs" c="dimmed">{rule.escalationTo}</Text>
                      </div>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={rule.isActive ? 'green' : 'gray'} variant="light">
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon variant="subtle" color="blue">
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" color="red">
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>

        {/* Task Templates Tab */}
        <Tabs.Panel value="templates" pt="lg">
          <Card withBorder>
            <Group justify="space-between" mb="md">
              <div>
                <Title order={3}>Task Templates</Title>
                <Text size="sm" c="dimmed">
                  Create reusable task templates with checklists
                </Text>
              </div>
              <Button leftSection={<IconPlus size={16} />} onClick={openTemplate}>
                Add Template
              </Button>
            </Group>

            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Template Name</Table.Th>
                  <Table.Th>Task Type</Table.Th>
                  <Table.Th>Est. Hours</Table.Th>
                  <Table.Th>Checklist Items</Table.Th>
                  <Table.Th>Usage Count</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {taskTemplates.map((template) => (
                  <Table.Tr key={template.id}>
                    <Table.Td>
                      <div>
                        <Text size="sm" fw={500}>{template.name}</Text>
                        <Text size="xs" c="dimmed">{template.description}</Text>
                      </div>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light">{template.taskType}</Badge>
                    </Table.Td>
                    <Table.Td>{template.estimatedHours}h</Table.Td>
                    <Table.Td>{template.checklist.length} items</Table.Td>
                    <Table.Td>
                      <Badge variant="light">{template.usageCount}</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={template.isActive ? 'green' : 'gray'} variant="light">
                        {template.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon variant="subtle" color="blue">
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon variant="subtle" color="red">
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Tabs.Panel>
      </Tabs>

      {/* Add Task Type Modal */}
      <Modal opened={taskTypeOpened} onClose={closeTaskType} title="Add Task Type" size="md">
        <form onSubmit={taskTypeForm.onSubmit(handleAddTaskType)}>
          <Stack gap="md">
            <TextInput
              label="Task Type Name"
              placeholder="Enter task type name"
              required
              {...taskTypeForm.getInputProps('name')}
            />
            
            <TextInput
              label="Category"
              placeholder="Enter category"
              required
              {...taskTypeForm.getInputProps('category')}
            />
            
            <Textarea
              label="Description"
              placeholder="Enter description"
              rows={3}
              {...taskTypeForm.getInputProps('description')}
            />
            
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Default Priority"
                  data={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                    { value: 'urgent', label: 'Urgent' }
                  ]}
                  {...taskTypeForm.getInputProps('defaultPriority')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label="Estimated Hours"
                  min={0.5}
                  step={0.5}
                  {...taskTypeForm.getInputProps('estimatedHours')}
                />
              </Grid.Col>
            </Grid>
            
            <Switch
              label="Recurring Task Type"
              description="This task type can be used for recurring tasks"
              {...taskTypeForm.getInputProps('isRecurring', { type: 'checkbox' })}
            />
            
            <Switch
              label="Active"
              description="Task type is available for use"
              {...taskTypeForm.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeTaskType}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add Task Type
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Add Priority Rule Modal */}
      <Modal opened={priorityRuleOpened} onClose={closePriorityRule} title="Add Priority Rule" size="md">
        <form onSubmit={priorityRuleForm.onSubmit(handleAddPriorityRule)}>
          <Stack gap="md">
            <TextInput
              label="Rule Name"
              placeholder="Enter rule name"
              required
              {...priorityRuleForm.getInputProps('name')}
            />
            
            <Select
              label="Task Type"
              placeholder="Select task type"
              data={taskTypes.map(t => ({ value: t.name, label: t.name }))}
              required
              {...priorityRuleForm.getInputProps('taskType')}
            />
            
            <MultiSelect
              label="Conditions"
              placeholder="Select conditions"
              data={[
                'Due within 1 day',
                'Due within 2 days',
                'Due within 1 week',
                'Client has employees',
                'Client type: Individual',
                'Client type: Business',
                'Tax season (Jan-Apr)',
                'Year-end (Nov-Dec)'
              ]}
              {...priorityRuleForm.getInputProps('conditions')}
            />
            
            <Select
              label="Priority"
              placeholder="Select priority"
              data={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' }
              ]}
              required
              {...priorityRuleForm.getInputProps('priority')}
            />
            
            <Switch
              label="Active Rule"
              description="Rule is active and will be applied"
              {...priorityRuleForm.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closePriorityRule}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add Rule
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Add SLA Rule Modal */}
      <Modal opened={slaRuleOpened} onClose={closeSLARule} title="Add SLA Rule" size="md">
        <form onSubmit={slaRuleForm.onSubmit(handleAddSLARule)}>
          <Stack gap="md">
            <TextInput
              label="Rule Name"
              placeholder="Enter rule name"
              required
              {...slaRuleForm.getInputProps('name')}
            />
            
            <Select
              label="Task Type"
              placeholder="Select task type"
              data={taskTypes.map(t => ({ value: t.name, label: t.name }))}
              required
              {...slaRuleForm.getInputProps('taskType')}
            />
            
            <Grid>
              <Grid.Col span={6}>
                <NumberInput
                  label="Lead Time (Hours)"
                  min={1}
                  {...slaRuleForm.getInputProps('leadTimeHours')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label="Warning Threshold (Hours)"
                  min={1}
                  {...slaRuleForm.getInputProps('warningThresholdHours')}
                />
              </Grid.Col>
            </Grid>
            
            <Select
              label="Escalation Policy"
              placeholder="Select escalation policy"
              data={[
                { value: 'notify', label: 'Notify Only' },
                { value: 'reassign', label: 'Reassign Task' },
                { value: 'escalate', label: 'Escalate to Manager' }
              ]}
              required
              {...slaRuleForm.getInputProps('escalationPolicy')}
            />
            
            <TextInput
              label="Escalation To"
              placeholder="Enter escalation target"
              required
              {...slaRuleForm.getInputProps('escalationTo')}
            />
            
            <Switch
              label="Active Rule"
              description="Rule is active and will be applied"
              {...slaRuleForm.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeSLARule}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add Rule
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Add Template Modal */}
      <Modal opened={templateOpened} onClose={closeTemplate} title="Add Task Template" size="lg">
        <form onSubmit={templateForm.onSubmit(handleAddTemplate)}>
          <Stack gap="md">
            <TextInput
              label="Template Name"
              placeholder="Enter template name"
              required
              {...templateForm.getInputProps('name')}
            />
            
            <Textarea
              label="Description"
              placeholder="Enter description"
              rows={3}
              {...templateForm.getInputProps('description')}
            />
            
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Task Type"
                  placeholder="Select task type"
                  data={taskTypes.map(t => ({ value: t.name, label: t.name }))}
                  required
                  {...templateForm.getInputProps('taskType')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label="Estimated Hours"
                  min={0.5}
                  step={0.5}
                  {...templateForm.getInputProps('estimatedHours')}
                />
              </Grid.Col>
            </Grid>
            
            <MultiSelect
              label="Checklist Items"
              placeholder="Add checklist items"
              data={[]}
              searchable
              creatable
              getCreateLabel={(query) => `+ Add "${query}"`}
              onCreate={(query) => {
                const item = { value: query, label: query };
                return item;
              }}
              {...templateForm.getInputProps('checklist')}
            />
            
            <Switch
              label="Active Template"
              description="Template is available for use"
              {...templateForm.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeTemplate}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add Template
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
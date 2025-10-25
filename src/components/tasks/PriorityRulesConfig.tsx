'use client';

import { useState } from 'react';
import {
  Modal,
  Stack,
  Text,
  Button,
  Group,
  Card,
  Badge,
  ActionIcon,
  Menu,
  TextInput,
  Select,
  NumberInput,
  Textarea,
  Switch,
  Table,
  ScrollArea,
  Divider
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { 
  IconPlus, 
  IconDots, 
  IconEdit, 
  IconTrash, 
  IconArrowUp, 
  IconArrowDown,
  IconSettings
} from '@tabler/icons-react';
import { Task } from '@/lib/sample-data/types';

interface PriorityRule {
  id: string;
  name: string;
  description: string;
  taskType: Task['type'] | 'all';
  conditions: PriorityCondition[];
  priorityBoost: number;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

interface PriorityCondition {
  field: 'dueDate' | 'estimatedHours' | 'clientType' | 'taskAge' | 'assignee';
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'days_until' | 'days_since';
  value: string | number;
}

interface PriorityRulesConfigProps {
  opened: boolean;
  onClose: () => void;
}

// Mock priority rules data
const mockPriorityRules: PriorityRule[] = [
  {
    id: 'rule-1',
    name: 'Urgent Due Date',
    description: 'Tasks due within 24 hours get highest priority',
    taskType: 'all',
    conditions: [
      { field: 'dueDate', operator: 'days_until', value: 1 }
    ],
    priorityBoost: 100,
    isActive: true,
    order: 1,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'rule-2',
    name: 'Tax Preparation Priority',
    description: 'Tax preparation tasks get higher priority during tax season',
    taskType: 'tax_prep',
    conditions: [
      { field: 'dueDate', operator: 'days_until', value: 7 }
    ],
    priorityBoost: 50,
    isActive: true,
    order: 2,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'rule-3',
    name: 'Payroll Processing',
    description: 'Payroll tasks get priority on processing days',
    taskType: 'payroll',
    conditions: [
      { field: 'dueDate', operator: 'days_until', value: 2 }
    ],
    priorityBoost: 75,
    isActive: true,
    order: 3,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'rule-4',
    name: 'Large Task Penalty',
    description: 'Tasks over 8 hours get lower priority to prevent blocking',
    taskType: 'all',
    conditions: [
      { field: 'estimatedHours', operator: 'greater_than', value: 8 }
    ],
    priorityBoost: -25,
    isActive: true,
    order: 4,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'rule-5',
    name: 'Overdue Tasks',
    description: 'Overdue tasks get maximum priority boost',
    taskType: 'all',
    conditions: [
      { field: 'dueDate', operator: 'days_since', value: 0 }
    ],
    priorityBoost: 200,
    isActive: true,
    order: 5,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  }
];

interface RuleFormData {
  name: string;
  description: string;
  taskType: Task['type'] | 'all';
  conditions: PriorityCondition[];
  priorityBoost: number;
  isActive: boolean;
}

export function PriorityRulesConfig({ opened, onClose }: PriorityRulesConfigProps) {
  const [rules, setRules] = useState<PriorityRule[]>(mockPriorityRules);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRule, setEditingRule] = useState<PriorityRule | null>(null);

  const form = useForm<RuleFormData>({
    initialValues: {
      name: '',
      description: '',
      taskType: 'all',
      conditions: [{ field: 'dueDate', operator: 'days_until', value: 1 }],
      priorityBoost: 10,
      isActive: true
    },
    validate: {
      name: (value) => (value.length < 3 ? 'Name must be at least 3 characters' : null),
      description: (value) => (value.length < 10 ? 'Description must be at least 10 characters' : null),
    }
  });

  const handleCreateRule = (values: RuleFormData) => {
    const newRule: PriorityRule = {
      id: `rule-${Date.now()}`,
      name: values.name,
      description: values.description,
      taskType: values.taskType,
      conditions: values.conditions,
      priorityBoost: values.priorityBoost,
      isActive: values.isActive,
      order: rules.length + 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setRules(prev => [...prev, newRule]);
    setShowCreateForm(false);
    form.reset();
    
    notifications.show({
      title: 'Priority Rule Created',
      message: 'Priority rule has been created successfully',
      color: 'green'
    });
  };

  const handleEditRule = (rule: PriorityRule) => {
    setEditingRule(rule);
    form.setValues({
      name: rule.name,
      description: rule.description,
      taskType: rule.taskType,
      conditions: rule.conditions,
      priorityBoost: rule.priorityBoost,
      isActive: rule.isActive
    });
    setShowCreateForm(true);
  };

  const handleUpdateRule = (values: RuleFormData) => {
    if (!editingRule) return;

    const updatedRule: PriorityRule = {
      ...editingRule,
      name: values.name,
      description: values.description,
      taskType: values.taskType,
      conditions: values.conditions,
      priorityBoost: values.priorityBoost,
      isActive: values.isActive,
      updatedAt: new Date()
    };

    setRules(prev => prev.map(r => r.id === editingRule.id ? updatedRule : r));
    setShowCreateForm(false);
    setEditingRule(null);
    form.reset();
    
    notifications.show({
      title: 'Priority Rule Updated',
      message: 'Priority rule has been updated successfully',
      color: 'blue'
    });
  };

  const handleDeleteRule = (ruleId: string) => {
    setRules(prev => prev.filter(r => r.id !== ruleId));
    notifications.show({
      title: 'Priority Rule Deleted',
      message: 'Priority rule has been deleted',
      color: 'red'
    });
  };

  const handleToggleRule = (ruleId: string) => {
    setRules(prev => prev.map(r => 
      r.id === ruleId ? { ...r, isActive: !r.isActive, updatedAt: new Date() } : r
    ));
  };

  const moveRule = (ruleId: string, direction: 'up' | 'down') => {
    const ruleIndex = rules.findIndex(r => r.id === ruleId);
    if (ruleIndex === -1) return;

    const newRules = [...rules];
    const targetIndex = direction === 'up' ? ruleIndex - 1 : ruleIndex + 1;

    if (targetIndex < 0 || targetIndex >= newRules.length) return;

    // Swap the rules
    [newRules[ruleIndex], newRules[targetIndex]] = [newRules[targetIndex], newRules[ruleIndex]];
    
    // Update order numbers
    newRules.forEach((rule, index) => {
      rule.order = index + 1;
    });

    setRules(newRules);
  };

  const addCondition = () => {
    form.setFieldValue('conditions', [
      ...form.values.conditions,
      { field: 'dueDate', operator: 'days_until', value: 1 }
    ]);
  };

  const updateCondition = (index: number, field: keyof PriorityCondition, value: any) => {
    const newConditions = [...form.values.conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    form.setFieldValue('conditions', newConditions);
  };

  const removeCondition = (index: number) => {
    const newConditions = [...form.values.conditions];
    newConditions.splice(index, 1);
    form.setFieldValue('conditions', newConditions);
  };

  const getConditionDisplay = (condition: PriorityCondition) => {
    const fieldLabels = {
      dueDate: 'Due Date',
      estimatedHours: 'Estimated Hours',
      clientType: 'Client Type',
      taskAge: 'Task Age',
      assignee: 'Assignee'
    };

    const operatorLabels = {
      equals: 'equals',
      greater_than: 'greater than',
      less_than: 'less than',
      contains: 'contains',
      days_until: 'days until',
      days_since: 'days since'
    };

    return `${fieldLabels[condition.field]} ${operatorLabels[condition.operator]} ${condition.value}`;
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title="Priority Rules Configuration"
        size="xl"
        centered
      >
        <Stack>
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Configure automatic priority rules to help organize tasks efficiently.
            </Text>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => setShowCreateForm(true)}
            >
              Add Rule
            </Button>
          </Group>

          <ScrollArea h={400}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Order</Table.Th>
                  <Table.Th>Rule Name</Table.Th>
                  <Table.Th>Task Type</Table.Th>
                  <Table.Th>Priority Boost</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rules.map((rule, index) => (
                  <Table.Tr key={rule.id}>
                    <Table.Td>
                      <Group gap="xs">
                        <Text size="sm">{rule.order}</Text>
                        <div>
                          <ActionIcon
                            size="xs"
                            variant="subtle"
                            onClick={() => moveRule(rule.id, 'up')}
                            disabled={index === 0}
                          >
                            <IconArrowUp size={12} />
                          </ActionIcon>
                          <ActionIcon
                            size="xs"
                            variant="subtle"
                            onClick={() => moveRule(rule.id, 'down')}
                            disabled={index === rules.length - 1}
                          >
                            <IconArrowDown size={12} />
                          </ActionIcon>
                        </div>
                      </Group>
                    </Table.Td>
                    
                    <Table.Td>
                      <div>
                        <Text size="sm" fw={500}>{rule.name}</Text>
                        <Text size="xs" c="dimmed">{rule.description}</Text>
                      </div>
                    </Table.Td>
                    
                    <Table.Td>
                      <Badge variant="light">
                        {rule.taskType === 'all' ? 'All Types' : rule.taskType.replace('_', ' ')}
                      </Badge>
                    </Table.Td>
                    
                    <Table.Td>
                      <Badge 
                        color={rule.priorityBoost > 0 ? 'green' : rule.priorityBoost < 0 ? 'red' : 'gray'}
                      >
                        {rule.priorityBoost > 0 ? '+' : ''}{rule.priorityBoost}
                      </Badge>
                    </Table.Td>
                    
                    <Table.Td>
                      <Switch
                        checked={rule.isActive}
                        onChange={() => handleToggleRule(rule.id)}
                        size="sm"
                      />
                    </Table.Td>
                    
                    <Table.Td>
                      <Menu>
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray">
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item
                            leftSection={<IconEdit size={14} />}
                            onClick={() => handleEditRule(rule)}
                          >
                            Edit
                          </Menu.Item>
                          <Menu.Item
                            leftSection={<IconTrash size={14} />}
                            color="red"
                            onClick={() => handleDeleteRule(rule.id)}
                          >
                            Delete
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Stack>
      </Modal>

      {/* Create/Edit Rule Modal */}
      <Modal
        opened={showCreateForm}
        onClose={() => {
          setShowCreateForm(false);
          setEditingRule(null);
          form.reset();
        }}
        title={editingRule ? 'Edit Priority Rule' : 'Create Priority Rule'}
        size="lg"
        centered
      >
        <form onSubmit={form.onSubmit(editingRule ? handleUpdateRule : handleCreateRule)}>
          <Stack>
            <TextInput
              label="Rule Name"
              placeholder="Enter rule name"
              required
              {...form.getInputProps('name')}
            />

            <Textarea
              label="Description"
              placeholder="Describe what this rule does"
              required
              minRows={2}
              {...form.getInputProps('description')}
            />

            <Select
              label="Task Type"
              description="Apply this rule to specific task types or all tasks"
              data={[
                { value: 'all', label: 'All Task Types' },
                { value: 'bookkeeping', label: 'Bookkeeping' },
                { value: 'tax_prep', label: 'Tax Preparation' },
                { value: 'payroll', label: 'Payroll' },
                { value: 'cleanup', label: 'Cleanup' },
                { value: 'setup', label: 'Setup' },
                { value: 'consultation', label: 'Consultation' }
              ]}
              {...form.getInputProps('taskType')}
            />

            <NumberInput
              label="Priority Boost"
              description="Positive numbers increase priority, negative numbers decrease it"
              placeholder="Enter priority boost value"
              min={-100}
              max={200}
              {...form.getInputProps('priorityBoost')}
            />

            <div>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={500}>Conditions</Text>
                <Button size="xs" variant="light" onClick={addCondition}>
                  Add Condition
                </Button>
              </Group>

              <Stack gap="xs">
                {form.values.conditions.map((condition, index) => (
                  <Card key={index} p="sm" withBorder>
                    <Group>
                      <Select
                        placeholder="Field"
                        data={[
                          { value: 'dueDate', label: 'Due Date' },
                          { value: 'estimatedHours', label: 'Estimated Hours' },
                          { value: 'clientType', label: 'Client Type' },
                          { value: 'taskAge', label: 'Task Age' },
                          { value: 'assignee', label: 'Assignee' }
                        ]}
                        value={condition.field}
                        onChange={(value) => updateCondition(index, 'field', value)}
                        style={{ width: '150px' }}
                      />

                      <Select
                        placeholder="Operator"
                        data={[
                          { value: 'equals', label: 'Equals' },
                          { value: 'greater_than', label: 'Greater Than' },
                          { value: 'less_than', label: 'Less Than' },
                          { value: 'contains', label: 'Contains' },
                          { value: 'days_until', label: 'Days Until' },
                          { value: 'days_since', label: 'Days Since' }
                        ]}
                        value={condition.operator}
                        onChange={(value) => updateCondition(index, 'operator', value)}
                        style={{ width: '150px' }}
                      />

                      <TextInput
                        placeholder="Value"
                        value={condition.value.toString()}
                        onChange={(e) => updateCondition(index, 'value', e.currentTarget.value)}
                        style={{ flex: 1 }}
                      />

                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => removeCondition(index)}
                        disabled={form.values.conditions.length === 1}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Card>
                ))}
              </Stack>
            </div>

            <Switch
              label="Active"
              description="Enable this rule to affect task prioritization"
              {...form.getInputProps('isActive', { type: 'checkbox' })}
            />
          </Stack>

          <Group justify="flex-end" mt="xl">
            <Button
              variant="light"
              onClick={() => {
                setShowCreateForm(false);
                setEditingRule(null);
                form.reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingRule ? 'Update Rule' : 'Create Rule'}
            </Button>
          </Group>
        </form>
      </Modal>
    </>
  );
}
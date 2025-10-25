'use client';

import { useState } from 'react';
import { 
  Card, 
  Text, 
  Group, 
  Stack,
  Badge,
  Button,
  Grid,
  ActionIcon,
  Menu,
  Modal,
  TextInput,
  Textarea,
  NumberInput,
  Select,
  Checkbox,
  Divider
} from '@mantine/core';
import { 
  IconTemplate,
  IconPlus,
  IconDots,
  IconEdit,
  IconTrash,
  IconCopy,
  IconDownload,
  IconUpload,
  IconSettings,
  IconCheck,
  IconClock
} from '@tabler/icons-react';

interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: 'cleanup' | 'setup' | 'tax_prep' | 'audit' | 'consultation' | 'custom';
  estimatedHours: number;
  hourlyRate: number;
  milestones: TemplateMilestone[];
  tasks: TemplateTask[];
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface TemplateMilestone {
  id: string;
  title: string;
  description: string;
  daysFromStart: number;
  estimatedHours: number;
  order: number;
}

interface TemplateTask {
  id: string;
  title: string;
  description: string;
  milestoneId?: string;
  estimatedHours: number;
  isRequired: boolean;
  order: number;
}

export function ProjectTemplates() {
  const [templates, setTemplates] = useState<ProjectTemplate[]>([
    {
      id: '1',
      name: 'Year-End Cleanup',
      description: 'Complete year-end bookkeeping cleanup including reconciliations, adjustments, and financial statement preparation',
      category: 'cleanup',
      estimatedHours: 40,
      hourlyRate: 125,
      usageCount: 15,
      isActive: true,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-02-20'),
      milestones: [
        {
          id: 'm1',
          title: 'Initial Assessment',
          description: 'Review books and identify issues',
          daysFromStart: 2,
          estimatedHours: 8,
          order: 1
        },
        {
          id: 'm2',
          title: 'Reconciliation & Corrections',
          description: 'Complete all reconciliations and make necessary adjustments',
          daysFromStart: 10,
          estimatedHours: 24,
          order: 2
        },
        {
          id: 'm3',
          title: 'Final Review & Delivery',
          description: 'Quality review and client presentation',
          daysFromStart: 14,
          estimatedHours: 8,
          order: 3
        }
      ],
      tasks: [
        {
          id: 't1',
          title: 'Bank Reconciliation',
          description: 'Reconcile all bank accounts for the year',
          milestoneId: 'm2',
          estimatedHours: 6,
          isRequired: true,
          order: 1
        },
        {
          id: 't2',
          title: 'Credit Card Reconciliation',
          description: 'Reconcile all credit card accounts',
          milestoneId: 'm2',
          estimatedHours: 4,
          isRequired: true,
          order: 2
        },
        {
          id: 't3',
          title: 'Prepare Financial Statements',
          description: 'Generate P&L, Balance Sheet, and Cash Flow',
          milestoneId: 'm3',
          estimatedHours: 4,
          isRequired: true,
          order: 3
        }
      ]
    },
    {
      id: '2',
      name: 'QuickBooks Setup',
      description: 'Complete QuickBooks setup for new clients including chart of accounts, initial data entry, and training',
      category: 'setup',
      estimatedHours: 25,
      hourlyRate: 150,
      usageCount: 8,
      isActive: true,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-02-15'),
      milestones: [
        {
          id: 'm1',
          title: 'System Configuration',
          description: 'Set up QuickBooks and configure settings',
          daysFromStart: 3,
          estimatedHours: 8,
          order: 1
        },
        {
          id: 'm2',
          title: 'Data Migration',
          description: 'Import historical data and set up recurring transactions',
          daysFromStart: 7,
          estimatedHours: 12,
          order: 2
        },
        {
          id: 'm3',
          title: 'Training & Handoff',
          description: 'Train client and establish ongoing processes',
          daysFromStart: 10,
          estimatedHours: 5,
          order: 3
        }
      ],
      tasks: [
        {
          id: 't1',
          title: 'Create Chart of Accounts',
          description: 'Set up industry-specific chart of accounts',
          milestoneId: 'm1',
          estimatedHours: 3,
          isRequired: true,
          order: 1
        },
        {
          id: 't2',
          title: 'Configure Tax Settings',
          description: 'Set up tax codes and reporting preferences',
          milestoneId: 'm1',
          estimatedHours: 2,
          isRequired: true,
          order: 2
        },
        {
          id: 't3',
          title: 'Import Opening Balances',
          description: 'Enter opening balances and historical data',
          milestoneId: 'm2',
          estimatedHours: 6,
          isRequired: true,
          order: 3
        }
      ]
    },
    {
      id: '3',
      name: 'Tax Preparation Project',
      description: 'Complete tax preparation including document collection, preparation, and filing',
      category: 'tax_prep',
      estimatedHours: 15,
      hourlyRate: 175,
      usageCount: 25,
      isActive: true,
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-03-01'),
      milestones: [
        {
          id: 'm1',
          title: 'Document Collection',
          description: 'Gather all required tax documents',
          daysFromStart: 5,
          estimatedHours: 3,
          order: 1
        },
        {
          id: 'm2',
          title: 'Tax Preparation',
          description: 'Prepare tax returns and supporting schedules',
          daysFromStart: 10,
          estimatedHours: 10,
          order: 2
        },
        {
          id: 'm3',
          title: 'Review & Filing',
          description: 'Review with client and file returns',
          daysFromStart: 14,
          estimatedHours: 2,
          order: 3
        }
      ],
      tasks: [
        {
          id: 't1',
          title: 'Collect W-2s and 1099s',
          description: 'Gather all income documents',
          milestoneId: 'm1',
          estimatedHours: 1,
          isRequired: true,
          order: 1
        },
        {
          id: 't2',
          title: 'Prepare Federal Return',
          description: 'Complete federal tax return',
          milestoneId: 'm2',
          estimatedHours: 6,
          isRequired: true,
          order: 2
        },
        {
          id: 't3',
          title: 'Prepare State Return',
          description: 'Complete state tax return',
          milestoneId: 'm2',
          estimatedHours: 3,
          isRequired: true,
          order: 3
        }
      ]
    }
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const getCategoryColor = (category: ProjectTemplate['category']) => {
    switch (category) {
      case 'cleanup': return 'orange';
      case 'setup': return 'blue';
      case 'tax_prep': return 'green';
      case 'audit': return 'purple';
      case 'consultation': return 'cyan';
      case 'custom': return 'gray';
      default: return 'gray';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleTemplateClick = (template: ProjectTemplate) => {
    setSelectedTemplate(template);
    setEditMode(false);
    setModalOpened(true);
  };

  const handleCreateProject = (template: ProjectTemplate) => {
    // This would integrate with the project creation workflow
    console.log('Creating project from template:', template.name);
    // Update usage count
    setTemplates(prev => prev.map(t => 
      t.id === template.id 
        ? { ...t, usageCount: t.usageCount + 1 }
        : t
    ));
  };

  return (
    <div className="space-y-6">
      {/* Template Controls */}
      <Card withBorder padding="md">
        <Group justify="space-between">
          <div>
            <Text fw={600}>Project Templates</Text>
            <Text size="sm" c="dimmed">
              {templates.length} templates • {templates.filter(t => t.isActive).length} active
            </Text>
          </div>
          
          <Group>
            <Button 
              size="sm" 
              leftSection={<IconPlus size={14} />}
              onClick={() => {
                setSelectedTemplate(null);
                setEditMode(true);
                setModalOpened(true);
              }}
            >
              New Template
            </Button>
            
            <Menu shadow="md" width={200}>
              <Menu.Target>
                <ActionIcon variant="light" size="lg">
                  <IconDots size={16} />
                </ActionIcon>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Item leftSection={<IconUpload size={14} />}>
                  Import Templates
                </Menu.Item>
                <Menu.Item leftSection={<IconDownload size={14} />}>
                  Export Templates
                </Menu.Item>
                <Menu.Item leftSection={<IconSettings size={14} />}>
                  Template Settings
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Card>      {/*
 Template Grid */}
      <Grid>
        {templates.map((template) => (
          <Grid.Col key={template.id} span={{ base: 12, md: 6, lg: 4 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder className="h-full">
              <Group justify="space-between" mb="xs">
                <Text fw={500} size="lg" className="truncate">
                  {template.name}
                </Text>
                <Menu shadow="md" width={200}>
                  <Menu.Target>
                    <ActionIcon variant="subtle" color="gray">
                      <IconDots size={16} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item 
                      leftSection={<IconTemplate size={14} />}
                      onClick={() => handleCreateProject(template)}
                    >
                      Create Project
                    </Menu.Item>
                    <Menu.Item 
                      leftSection={<IconEdit size={14} />}
                      onClick={() => handleTemplateClick(template)}
                    >
                      View Details
                    </Menu.Item>
                    <Menu.Item leftSection={<IconCopy size={14} />}>
                      Duplicate
                    </Menu.Item>
                    <Menu.Item leftSection={<IconTrash size={14} />} color="red">
                      Delete
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>

              <Text size="sm" c="dimmed" mb="md" className="line-clamp-2">
                {template.description}
              </Text>

              <Stack gap="sm">
                <Group justify="space-between">
                  <Text size="sm" fw={500}>Category:</Text>
                  <Badge color={getCategoryColor(template.category)} variant="light">
                    {template.category.replace('_', ' ')}
                  </Badge>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Estimated Hours:</Text>
                  <Group gap="xs">
                    <IconClock size={14} />
                    <Text size="sm">{template.estimatedHours}h</Text>
                  </Group>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Rate:</Text>
                  <Text size="sm">{formatCurrency(template.hourlyRate)}/hr</Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Total Value:</Text>
                  <Text size="sm" fw={600}>
                    {formatCurrency(template.estimatedHours * template.hourlyRate)}
                  </Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Milestones:</Text>
                  <Text size="sm">{template.milestones.length}</Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Tasks:</Text>
                  <Text size="sm">{template.tasks.length}</Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Usage:</Text>
                  <Text size="sm" c="dimmed">{template.usageCount} times</Text>
                </Group>

                <Divider />

                <Group justify="space-between">
                  <Button 
                    size="xs" 
                    variant="light"
                    onClick={() => handleTemplateClick(template)}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="xs"
                    onClick={() => handleCreateProject(template)}
                  >
                    Use Template
                  </Button>
                </Group>
              </Stack>
            </Card>
          </Grid.Col>
        ))}
      </Grid>

      {/* Template Details/Edit Modal */}
      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={editMode ? 'Create/Edit Template' : selectedTemplate?.name || 'Template Details'}
        size="xl"
      >
        {selectedTemplate && !editMode && (
          <Stack gap="md">
            <Group justify="space-between">
              <div>
                <Text size="lg" fw={600}>{selectedTemplate.name}</Text>
                <Badge color={getCategoryColor(selectedTemplate.category)} variant="light">
                  {selectedTemplate.category.replace('_', ' ')}
                </Badge>
              </div>
              <Button 
                size="sm" 
                onClick={() => setEditMode(true)}
                leftSection={<IconEdit size={14} />}
              >
                Edit Template
              </Button>
            </Group>

            <Text>{selectedTemplate.description}</Text>

            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Estimated Hours:</Text>
                <Text size="sm">{selectedTemplate.estimatedHours}h</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Hourly Rate:</Text>
                <Text size="sm">{formatCurrency(selectedTemplate.hourlyRate)}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Total Value:</Text>
                <Text size="sm" fw={600}>
                  {formatCurrency(selectedTemplate.estimatedHours * selectedTemplate.hourlyRate)}
                </Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Usage Count:</Text>
                <Text size="sm">{selectedTemplate.usageCount} times</Text>
              </Grid.Col>
            </Grid>

            <div>
              <Text size="lg" fw={600} mb="md">Milestones</Text>
              <Stack gap="sm">
                {selectedTemplate.milestones.map((milestone) => (
                  <Card key={milestone.id} withBorder padding="sm">
                    <Group justify="space-between" mb="xs">
                      <Text fw={500}>{milestone.title}</Text>
                      <Group gap="xs">
                        <Text size="xs" c="dimmed">Day {milestone.daysFromStart}</Text>
                        <Text size="xs" c="dimmed">{milestone.estimatedHours}h</Text>
                      </Group>
                    </Group>
                    <Text size="sm" c="dimmed">{milestone.description}</Text>
                  </Card>
                ))}
              </Stack>
            </div>

            <div>
              <Text size="lg" fw={600} mb="md">Tasks</Text>
              <Stack gap="sm">
                {selectedTemplate.tasks.map((task) => (
                  <Card key={task.id} withBorder padding="sm">
                    <Group justify="space-between" mb="xs">
                      <Group>
                        <Checkbox 
                          checked={task.isRequired} 
                          readOnly 
                          size="sm"
                        />
                        <Text fw={500}>{task.title}</Text>
                      </Group>
                      <Text size="xs" c="dimmed">{task.estimatedHours}h</Text>
                    </Group>
                    <Text size="sm" c="dimmed">{task.description}</Text>
                  </Card>
                ))}
              </Stack>
            </div>

            <Group justify="space-between">
              <Button variant="outline" onClick={() => setModalOpened(false)}>
                Close
              </Button>
              <Button onClick={() => handleCreateProject(selectedTemplate)}>
                Create Project from Template
              </Button>
            </Group>
          </Stack>
        )}

        {editMode && (
          <Stack gap="md">
            <TextInput
              label="Template Name"
              placeholder="Enter template name"
              value={selectedTemplate?.name || ''}
              required
            />
            
            <Textarea
              label="Description"
              placeholder="Describe what this template is for"
              value={selectedTemplate?.description || ''}
              rows={3}
            />

            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Category"
                  data={[
                    { value: 'cleanup', label: 'Cleanup' },
                    { value: 'setup', label: 'Setup' },
                    { value: 'tax_prep', label: 'Tax Preparation' },
                    { value: 'audit', label: 'Audit' },
                    { value: 'consultation', label: 'Consultation' },
                    { value: 'custom', label: 'Custom' }
                  ]}
                  value={selectedTemplate?.category || 'custom'}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <NumberInput
                  label="Estimated Hours"
                  value={selectedTemplate?.estimatedHours || 0}
                  min={0}
                  max={500}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <NumberInput
                  label="Hourly Rate"
                  value={selectedTemplate?.hourlyRate || 0}
                  min={0}
                  max={1000}
                  prefix="$"
                />
              </Grid.Col>
            </Grid>

            <Group justify="space-between">
              <Button 
                variant="outline" 
                onClick={() => {
                  setEditMode(false);
                  if (!selectedTemplate) setModalOpened(false);
                }}
              >
                Cancel
              </Button>
              <Button>
                {selectedTemplate ? 'Update Template' : 'Create Template'}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </div>
  );
}
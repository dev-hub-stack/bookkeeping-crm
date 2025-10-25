'use client';

import { useState } from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  Button,
  Modal,
  TextInput,
  Textarea,
  Select,
  Badge,
  ActionIcon,
  ScrollArea,
  Paper,
  Divider,
  Grid,
  Tooltip,
  Menu,
  UnstyledButton,
  Box,
} from '@mantine/core';
import {
  IconTemplate,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconMail,
  IconMessage,
  IconPhone,
  IconUsers,
  IconDots,
  IconSearch,
  IconStar,
  IconStarFilled,
} from '@tabler/icons-react';
import { Communication } from '@/lib/sample-data/types';

interface CommunicationTemplate {
  id: string;
  name: string;
  subject?: string;
  body: string;
  type: Communication['type'];
  category: 'bookkeeping' | 'tax' | 'payroll' | 'general' | 'follow_up' | 'onboarding';
  variables: string[]; // Variables like {client_name}, {company_name}, etc.
  isStarred: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface CommunicationTemplatesProps {
  onUseTemplate?: (template: CommunicationTemplate, variables: Record<string, string>) => void;
  className?: string;
}

// Sample templates for bookkeeping scenarios
const sampleTemplates: CommunicationTemplate[] = [
  {
    id: '1',
    name: 'Monthly Bookkeeping Complete',
    subject: 'Monthly Bookkeeping Complete - {company_name}',
    body: `Hi {client_name},

I've completed the monthly bookkeeping for {company_name} for {month_year}. Here's a summary:

• Bank reconciliations completed
• Expenses categorized and recorded
• Income properly allocated
• Financial reports generated

The reports are now available in your client portal. Please review and let me know if you have any questions.

Best regards,
{bookkeeper_name}`,
    type: 'email',
    category: 'bookkeeping',
    variables: ['client_name', 'company_name', 'month_year', 'bookkeeper_name'],
    isStarred: true,
    usageCount: 45,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Missing Documents Request',
    subject: 'Missing Documents Needed - {company_name}',
    body: `Hi {client_name},

To complete your bookkeeping for {period}, I need the following documents:

{document_list}

Please upload these to your client portal or email them to me at your earliest convenience. This will help ensure your books are accurate and up-to-date.

Thanks!
{bookkeeper_name}`,
    type: 'email',
    category: 'follow_up',
    variables: ['client_name', 'company_name', 'period', 'document_list', 'bookkeeper_name'],
    isStarred: true,
    usageCount: 32,
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: '3',
    name: 'Tax Season Preparation',
    subject: 'Tax Season Preparation - Action Required',
    body: `Hi {client_name},

Tax season is approaching! To ensure we're prepared for {company_name}'s tax filing, please provide:

• Year-end bank statements
• 1099s and other tax documents
• Any missing receipts or invoices
• Confirmation of any major business changes

Deadline: {deadline_date}

Let me know if you have any questions!

{bookkeeper_name}`,
    type: 'email',
    category: 'tax',
    variables: ['client_name', 'company_name', 'deadline_date', 'bookkeeper_name'],
    isStarred: false,
    usageCount: 28,
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05'),
  },
  {
    id: '4',
    name: 'Payroll Reminder',
    body: `Hi {client_name}, this is a reminder that payroll for {company_name} is due on {due_date}. Please confirm employee hours and any changes by {confirmation_deadline}. Thanks!`,
    type: 'sms',
    category: 'payroll',
    variables: ['client_name', 'company_name', 'due_date', 'confirmation_deadline'],
    isStarred: false,
    usageCount: 67,
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-08'),
  },
  {
    id: '5',
    name: 'Welcome New Client',
    subject: 'Welcome to {firm_name} - Getting Started',
    body: `Dear {client_name},

Welcome to {firm_name}! We're excited to work with you and {company_name}.

To get started, I'll need:
• Access to your accounting software
• Recent bank statements
• Previous year's tax returns
• List of current vendors and customers

I've set up your client portal where you can securely upload documents and view reports. Login details will be sent separately.

Looking forward to working together!

{bookkeeper_name}
{firm_name}`,
    type: 'email',
    category: 'onboarding',
    variables: ['client_name', 'company_name', 'firm_name', 'bookkeeper_name'],
    isStarred: true,
    usageCount: 15,
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12'),
  },
  {
    id: '6',
    name: 'Expense Clarification',
    subject: 'Expense Clarification Needed - {company_name}',
    body: `Hi {client_name},

I'm reviewing the expenses for {company_name} and need clarification on:

{expense_details}

Could you please provide more details about these transactions? This will help ensure proper categorization for tax purposes.

Thanks!
{bookkeeper_name}`,
    type: 'email',
    category: 'bookkeeping',
    variables: ['client_name', 'company_name', 'expense_details', 'bookkeeper_name'],
    isStarred: false,
    usageCount: 23,
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
];

export function CommunicationTemplates({ onUseTemplate, className }: CommunicationTemplatesProps) {
  const [templates, setTemplates] = useState<CommunicationTemplate[]>(sampleTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<CommunicationTemplate | null>(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showVariableModal, setShowVariableModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<CommunicationTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = !searchQuery || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getTypeIcon = (type: Communication['type']) => {
    switch (type) {
      case 'email':
        return <IconMail size={16} />;
      case 'sms':
        return <IconMessage size={16} />;
      case 'call':
        return <IconPhone size={16} />;
      case 'chat':
        return <IconUsers size={16} />;
      case 'portal':
        return <IconMessage size={16} />;
      default:
        return <IconMessage size={16} />;
    }
  };

  const getTypeColor = (type: Communication['type']) => {
    switch (type) {
      case 'email':
        return 'blue';
      case 'sms':
        return 'green';
      case 'call':
        return 'orange';
      case 'chat':
        return 'purple';
      case 'portal':
        return 'teal';
      default:
        return 'gray';
    }
  };

  const getCategoryColor = (category: CommunicationTemplate['category']) => {
    switch (category) {
      case 'bookkeeping':
        return 'blue';
      case 'tax':
        return 'red';
      case 'payroll':
        return 'green';
      case 'follow_up':
        return 'orange';
      case 'onboarding':
        return 'purple';
      case 'general':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const handleUseTemplate = (template: CommunicationTemplate) => {
    if (template.variables.length > 0) {
      setSelectedTemplate(template);
      setVariableValues({});
      setShowVariableModal(true);
    } else {
      onUseTemplate?.(template, {});
    }
  };

  const handleConfirmUseTemplate = () => {
    if (selectedTemplate && onUseTemplate) {
      onUseTemplate(selectedTemplate, variableValues);
      setShowVariableModal(false);
      setSelectedTemplate(null);
      setVariableValues({});
    }
  };

  const toggleStar = (templateId: string) => {
    setTemplates(prev => prev.map(template => 
      template.id === templateId 
        ? { ...template, isStarred: !template.isStarred }
        : template
    ));
  };

  const duplicateTemplate = (template: CommunicationTemplate) => {
    const newTemplate: CommunicationTemplate = {
      ...template,
      id: Date.now().toString(),
      name: `${template.name} (Copy)`,
      usageCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTemplates(prev => [newTemplate, ...prev]);
  };

  const deleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(template => template.id !== templateId));
  };

  return (
    <Card withBorder className={className}>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Text fw={600} size="lg">Communication Templates</Text>
            <Text size="sm" c="dimmed">
              Pre-written messages for common bookkeeping scenarios
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setShowTemplateModal(true)}
          >
            New Template
          </Button>
        </Group>

        {/* Search and Filters */}
        <Group>
          <TextInput
            placeholder="Search templates..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Select
            placeholder="All categories"
            data={[
              { value: 'bookkeeping', label: 'Bookkeeping' },
              { value: 'tax', label: 'Tax' },
              { value: 'payroll', label: 'Payroll' },
              { value: 'follow_up', label: 'Follow Up' },
              { value: 'onboarding', label: 'Onboarding' },
              { value: 'general', label: 'General' },
            ]}
            value={selectedCategory}
            onChange={setSelectedCategory}
            clearable
            w={150}
          />
        </Group>

        {/* Templates Grid */}
        <ScrollArea h={500}>
          <Grid>
            {filteredTemplates.map((template) => (
              <Grid.Col key={template.id} span={{ base: 12, md: 6 }}>
                <Paper p="md" withBorder h="100%">
                  <Stack gap="sm" h="100%">
                    <Group justify="space-between" align="flex-start">
                      <div style={{ flex: 1 }}>
                        <Group gap="xs" mb={4}>
                          <Text fw={500} size="sm" truncate>
                            {template.name}
                          </Text>
                          <ActionIcon
                            variant="subtle"
                            size="xs"
                            onClick={() => toggleStar(template.id)}
                          >
                            {template.isStarred ? (
                              <IconStarFilled size={12} color="var(--mantine-color-yellow-6)" />
                            ) : (
                              <IconStar size={12} />
                            )}
                          </ActionIcon>
                        </Group>
                        
                        <Group gap={4} mb="xs">
                          <Badge
                            size="xs"
                            color={getTypeColor(template.type)}
                            variant="light"
                            leftSection={getTypeIcon(template.type)}
                          >
                            {template.type.toUpperCase()}
                          </Badge>
                          <Badge
                            size="xs"
                            color={getCategoryColor(template.category)}
                            variant="light"
                          >
                            {template.category.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <Text size="xs" c="dimmed">
                            Used {template.usageCount} times
                          </Text>
                        </Group>
                      </div>
                      
                      <Menu shadow="md" width={150}>
                        <Menu.Target>
                          <ActionIcon variant="subtle" size="sm">
                            <IconDots size={14} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item
                            leftSection={<IconEdit size={14} />}
                            onClick={() => {
                              setEditingTemplate(template);
                              setShowTemplateModal(true);
                            }}
                          >
                            Edit
                          </Menu.Item>
                          <Menu.Item
                            leftSection={<IconCopy size={14} />}
                            onClick={() => duplicateTemplate(template)}
                          >
                            Duplicate
                          </Menu.Item>
                          <Menu.Divider />
                          <Menu.Item
                            leftSection={<IconTrash size={14} />}
                            color="red"
                            onClick={() => deleteTemplate(template.id)}
                          >
                            Delete
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Group>

                    {template.subject && (
                      <Text size="xs" c="dimmed" truncate>
                        Subject: {template.subject}
                      </Text>
                    )}

                    <Text size="xs" c="dimmed" style={{ flex: 1 }} lineClamp={3}>
                      {template.body}
                    </Text>

                    {template.variables.length > 0 && (
                      <Group gap={4}>
                        <Text size="xs" c="dimmed">Variables:</Text>
                        {template.variables.slice(0, 3).map((variable) => (
                          <Badge key={variable} size="xs" variant="outline">
                            {variable}
                          </Badge>
                        ))}
                        {template.variables.length > 3 && (
                          <Text size="xs" c="dimmed">
                            +{template.variables.length - 3} more
                          </Text>
                        )}
                      </Group>
                    )}

                    <Button
                      size="xs"
                      variant="light"
                      onClick={() => handleUseTemplate(template)}
                      leftSection={<IconTemplate size={14} />}
                    >
                      Use Template
                    </Button>
                  </Stack>
                </Paper>
              </Grid.Col>
            ))}
          </Grid>
        </ScrollArea>

        {/* Variable Input Modal */}
        <Modal
          opened={showVariableModal}
          onClose={() => setShowVariableModal(false)}
          title="Fill Template Variables"
          size="md"
        >
          {selectedTemplate && (
            <Stack gap="md">
              <Text size="sm" c="dimmed">
                Fill in the variables for "{selectedTemplate.name}"
              </Text>
              
              {selectedTemplate.variables.map((variable) => (
                <TextInput
                  key={variable}
                  label={variable.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  placeholder={`Enter ${variable.replace('_', ' ')}`}
                  value={variableValues[variable] || ''}
                  onChange={(e) => setVariableValues(prev => ({
                    ...prev,
                    [variable]: e.currentTarget.value
                  }))}
                />
              ))}

              <Group justify="flex-end" mt="md">
                <Button
                  variant="light"
                  onClick={() => setShowVariableModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirmUseTemplate}
                  disabled={selectedTemplate.variables.some(v => !variableValues[v])}
                >
                  Use Template
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>
      </Stack>
    </Card>
  );
}
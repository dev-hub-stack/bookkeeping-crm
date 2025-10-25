'use client';

import { useState } from 'react';
import {
  Card,
  Text,
  Group,
  Stack,
  Button,
  Select,
  MultiSelect,
  TextInput,
  Checkbox,
  Grid,
  Badge,
  Table,
  ActionIcon,
  Modal,
  Textarea,
  Divider,
  Alert
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import {
  IconPlus,
  IconTrash,
  IconDownload,
  IconSave,
  IconEye,
  IconSettings,
  IconInfoCircle,
  IconChartBar
} from '@tabler/icons-react';
import { DateValue } from '@mantine/dates';

interface ReportField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'percentage';
  source: 'clients' | 'tasks' | 'time_entries' | 'projects' | 'users';
}

interface ReportFilter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';
  value: string | number | Date | boolean;
}

interface CustomReport {
  id: string;
  name: string;
  description: string;
  fields: string[];
  filters: ReportFilter[];
  groupBy?: string;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  createdAt: Date;
  lastRun?: Date;
}

const AVAILABLE_FIELDS: ReportField[] = [
  // Client fields
  { id: 'client_name', name: 'Client Name', type: 'text', source: 'clients' },
  { id: 'client_email', name: 'Client Email', type: 'text', source: 'clients' },
  { id: 'client_industry', name: 'Industry', type: 'text', source: 'clients' },
  { id: 'client_created_date', name: 'Client Since', type: 'date', source: 'clients' },
  
  // Task fields
  { id: 'task_title', name: 'Task Title', type: 'text', source: 'tasks' },
  { id: 'task_type', name: 'Task Type', type: 'text', source: 'tasks' },
  { id: 'task_status', name: 'Task Status', type: 'text', source: 'tasks' },
  { id: 'task_priority', name: 'Priority', type: 'text', source: 'tasks' },
  { id: 'task_estimated_hours', name: 'Estimated Hours', type: 'number', source: 'tasks' },
  { id: 'task_actual_hours', name: 'Actual Hours', type: 'number', source: 'tasks' },
  { id: 'task_due_date', name: 'Due Date', type: 'date', source: 'tasks' },
  
  // Time entry fields
  { id: 'time_hours', name: 'Hours Worked', type: 'number', source: 'time_entries' },
  { id: 'time_hourly_rate', name: 'Hourly Rate', type: 'currency', source: 'time_entries' },
  { id: 'time_total_amount', name: 'Total Amount', type: 'currency', source: 'time_entries' },
  { id: 'time_billable', name: 'Billable', type: 'text', source: 'time_entries' },
  { id: 'time_date', name: 'Date', type: 'date', source: 'time_entries' },
  
  // Project fields
  { id: 'project_name', name: 'Project Name', type: 'text', source: 'projects' },
  { id: 'project_status', name: 'Project Status', type: 'text', source: 'projects' },
  { id: 'project_budget', name: 'Budget', type: 'currency', source: 'projects' },
  { id: 'project_progress', name: 'Progress', type: 'percentage', source: 'projects' },
  
  // User fields
  { id: 'user_name', name: 'Team Member', type: 'text', source: 'users' },
  { id: 'user_role', name: 'Role', type: 'text', source: 'users' },
];

export function CustomReportBuilder() {
  const [reports, setReports] = useState<CustomReport[]>([
    {
      id: '1',
      name: 'Client Billing Summary',
      description: 'Monthly billing summary by client',
      fields: ['client_name', 'time_hours', 'time_total_amount'],
      filters: [],
      sortBy: 'time_total_amount',
      sortOrder: 'desc',
      dateRange: { start: null, end: null },
      createdAt: new Date(),
      lastRun: new Date(),
    },
    {
      id: '2',
      name: 'Task Completion Report',
      description: 'Track task completion rates by team member',
      fields: ['user_name', 'task_title', 'task_status', 'task_actual_hours'],
      filters: [],
      sortBy: 'user_name',
      sortOrder: 'asc',
      dateRange: { start: null, end: null },
      createdAt: new Date(),
    },
  ]);

  const [isCreating, setIsCreating] = useState(false);
  const [editingReport, setEditingReport] = useState<CustomReport | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, string | number>[] | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Form state for creating/editing reports
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [filters, setFilters] = useState<ReportFilter[]>([]);
  const [groupBy, setGroupBy] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [dateRange, setDateRange] = useState<{start: DateValue, end: DateValue}>({
    start: null,
    end: null
  });

  const handleCreateReport = () => {
    setIsCreating(true);
    setEditingReport(null);
    resetForm();
  };

  const handleEditReport = (report: CustomReport) => {
    setEditingReport(report);
    setIsCreating(true);
    setReportName(report.name);
    setReportDescription(report.description);
    setSelectedFields(report.fields);
    setFilters(report.filters);
    setGroupBy(report.groupBy || '');
    setSortBy(report.sortBy || '');
    setSortOrder(report.sortOrder);
    setDateRange({
      start: report.dateRange.start,
      end: report.dateRange.end
    });
  };

  const resetForm = () => {
    setReportName('');
    setReportDescription('');
    setSelectedFields([]);
    setFilters([]);
    setGroupBy('');
    setSortBy('');
    setSortOrder('asc');
    setDateRange({ start: null, end: null });
  };

  const handleSaveReport = () => {
    const newReport: CustomReport = {
      id: editingReport?.id || Date.now().toString(),
      name: reportName,
      description: reportDescription,
      fields: selectedFields,
      filters,
      groupBy: groupBy || undefined,
      sortBy: sortBy || undefined,
      sortOrder,
      dateRange: {
        start: dateRange.start ? new Date(dateRange.start.toString()) : null,
        end: dateRange.end ? new Date(dateRange.end.toString()) : null,
      },
      createdAt: editingReport?.createdAt || new Date(),
    };

    if (editingReport) {
      setReports(prev => prev.map(r => r.id === editingReport.id ? newReport : r));
    } else {
      setReports(prev => [...prev, newReport]);
    }

    setIsCreating(false);
    setEditingReport(null);
    resetForm();
  };

  const handleDeleteReport = (reportId: string) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
  };

  const handleRunReport = (report: CustomReport) => {
    // Mock data generation for preview
    const mockData = Array.from({ length: 10 }, (_, i) => {
      const row: Record<string, string | number> = {};
      report.fields.forEach(fieldId => {
        const field = AVAILABLE_FIELDS.find(f => f.id === fieldId);
        if (field) {
          switch (field.type) {
            case 'text':
              row[fieldId] = `Sample ${field.name} ${i + 1}`;
              break;
            case 'number':
              row[fieldId] = Math.floor(Math.random() * 100) + 1;
              break;
            case 'currency':
              row[fieldId] = (Math.random() * 1000 + 100).toFixed(2);
              break;
            case 'percentage':
              row[fieldId] = Math.floor(Math.random() * 100);
              break;
            case 'date':
              row[fieldId] = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString();
              break;
          }
        }
      });
      return row;
    });

    setPreviewData(mockData);
    setShowPreview(true);

    // Update last run time
    setReports(prev => prev.map(r => 
      r.id === report.id ? { ...r, lastRun: new Date() } : r
    ));
  };

  const addFilter = () => {
    const newFilter: ReportFilter = {
      id: Date.now().toString(),
      field: selectedFields[0] || '',
      operator: 'equals',
      value: '',
    };
    setFilters(prev => [...prev, newFilter]);
  };

  const updateFilter = (filterId: string, updates: Partial<ReportFilter>) => {
    setFilters(prev => prev.map(f => 
      f.id === filterId ? { ...f, ...updates } : f
    ));
  };

  const removeFilter = (filterId: string) => {
    setFilters(prev => prev.filter(f => f.id !== filterId));
  };

  const fieldOptions = AVAILABLE_FIELDS.map(field => ({
    value: field.id,
    label: field.name,
    group: field.source.replace('_', ' ').toUpperCase(),
  }));

  const selectedFieldsData = selectedFields.map(fieldId => 
    AVAILABLE_FIELDS.find(f => f.id === fieldId)
  ).filter(Boolean);

  if (isCreating) {
    return (
      <Stack gap="xl">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Group justify="space-between" mb="md">
            <Text size="lg" fw={600}>
              {editingReport ? 'Edit Report' : 'Create Custom Report'}
            </Text>
            <Group>
              <Button variant="light" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSaveReport}
                disabled={!reportName || selectedFields.length === 0}
              >
                Save Report
              </Button>
            </Group>
          </Group>

          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="md">
                <TextInput
                  label="Report Name"
                  placeholder="Enter report name"
                  value={reportName}
                  onChange={(e) => setReportName(e.currentTarget.value)}
                  required
                />

                <Textarea
                  label="Description"
                  placeholder="Describe what this report shows"
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.currentTarget.value)}
                  rows={3}
                />

                <MultiSelect
                  label="Fields to Include"
                  placeholder="Select fields for your report"
                  data={fieldOptions}
                  value={selectedFields}
                  onChange={setSelectedFields}
                  searchable
                  required
                />

                <Group grow>
                  <Select
                    label="Group By"
                    placeholder="Optional grouping"
                    data={selectedFieldsData.map(field => ({
                      value: field!.id,
                      label: field!.name,
                    }))}
                    value={groupBy}
                    onChange={(value) => setGroupBy(value || '')}
                    clearable
                  />

                  <Select
                    label="Sort By"
                    placeholder="Sort field"
                    data={selectedFieldsData.map(field => ({
                      value: field!.id,
                      label: field!.name,
                    }))}
                    value={sortBy}
                    onChange={(value) => setSortBy(value || '')}
                    clearable
                  />

                  <Select
                    label="Sort Order"
                    data={[
                      { value: 'asc', label: 'Ascending' },
                      { value: 'desc', label: 'Descending' },
                    ]}
                    value={sortOrder}
                    onChange={(value) => setSortOrder(value as 'asc' | 'desc' || 'asc')}
                  />
                </Group>

                <Group grow>
                  <DatePickerInput
                    label="Start Date"
                    placeholder="Select start date"
                    value={dateRange.start}
                    onChange={(value) => setDateRange(prev => ({ ...prev, start: value }))}
                    clearable
                  />
                  <DatePickerInput
                    label="End Date"
                    placeholder="Select end date"
                    value={dateRange.end}
                    onChange={(value) => setDateRange(prev => ({ ...prev, end: value }))}
                    clearable
                  />
                </Group>
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="md">
                <Group justify="space-between">
                  <Text fw={500}>Filters</Text>
                  <Button size="xs" variant="light" onClick={addFilter}>
                    <IconPlus size={14} />
                  </Button>
                </Group>

                {filters.length === 0 ? (
                  <Alert icon={<IconInfoCircle size={16} />} color="blue">
                    No filters applied. Add filters to narrow down your report data.
                  </Alert>
                ) : (
                  <Stack gap="sm">
                    {filters.map((filter) => (
                      <Card key={filter.id} padding="sm" withBorder>
                        <Group>
                          <Select
                            placeholder="Field"
                            data={selectedFieldsData.map(field => ({
                              value: field!.id,
                              label: field!.name,
                            }))}
                            value={filter.field}
                            onChange={(value) => updateFilter(filter.id, { field: value || '' })}
                            w={120}
                          />
                          <Select
                            placeholder="Operator"
                            data={[
                              { value: 'equals', label: 'Equals' },
                              { value: 'contains', label: 'Contains' },
                              { value: 'greater_than', label: 'Greater than' },
                              { value: 'less_than', label: 'Less than' },
                              { value: 'between', label: 'Between' },
                              { value: 'in', label: 'In list' },
                            ]}
                            value={filter.operator}
                            onChange={(value) => updateFilter(filter.id, { operator: value as ReportFilter['operator'] })}
                            w={120}
                          />
                          <TextInput
                            placeholder="Value"
                            value={filter.value}
                            onChange={(e) => updateFilter(filter.id, { value: e.currentTarget.value })}
                            flex={1}
                          />
                          <ActionIcon 
                            color="red" 
                            variant="light"
                            onClick={() => removeFilter(filter.id)}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Group>
                      </Card>
                    ))}
                  </Stack>
                )}

                <Divider />

                <div>
                  <Text fw={500} mb="sm">Selected Fields Preview</Text>
                  <Group gap="xs">
                    {selectedFieldsData.map((field) => (
                      <Badge key={field!.id} variant="light">
                        {field!.name}
                      </Badge>
                    ))}
                  </Group>
                </div>
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      {/* Header */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between">
          <div>
            <Text size="lg" fw={600}>
              Custom Report Builder
            </Text>
            <Text size="sm" c="dimmed">
              Create and manage custom reports for your specific needs
            </Text>
          </div>
          <Button leftSection={<IconPlus size={16} />} onClick={handleCreateReport}>
            Create Report
          </Button>
        </Group>
      </Card>

      {/* Saved Reports */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text size="lg" fw={600} mb="md">
          Saved Reports
        </Text>

        {reports.length === 0 ? (
          <Alert icon={<IconInfoCircle size={16} />} color="blue">
            No custom reports created yet. Click &quot;Create Report&quot; to get started.
          </Alert>
        ) : (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Report Name</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Fields</Table.Th>
                <Table.Th>Last Run</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {reports.map((report) => (
                <Table.Tr key={report.id}>
                  <Table.Td>
                    <Text fw={500}>{report.name}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed" lineClamp={2}>
                      {report.description}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {report.fields.slice(0, 3).map(fieldId => {
                        const field = AVAILABLE_FIELDS.find(f => f.id === fieldId);
                        return (
                          <Badge key={fieldId} size="xs" variant="light">
                            {field?.name}
                          </Badge>
                        );
                      })}
                      {report.fields.length > 3 && (
                        <Badge size="xs" variant="light" color="gray">
                          +{report.fields.length - 3} more
                        </Badge>
                      )}
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {report.lastRun ? report.lastRun.toLocaleDateString() : 'Never'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon 
                        variant="light" 
                        color="blue"
                        onClick={() => handleRunReport(report)}
                      >
                        <IconEye size={16} />
                      </ActionIcon>
                      <ActionIcon 
                        variant="light" 
                        color="green"
                        onClick={() => handleRunReport(report)}
                      >
                        <IconDownload size={16} />
                      </ActionIcon>
                      <ActionIcon 
                        variant="light"
                        onClick={() => handleEditReport(report)}
                      >
                        <IconSettings size={16} />
                      </ActionIcon>
                      <ActionIcon 
                        variant="light" 
                        color="red"
                        onClick={() => handleDeleteReport(report.id)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>

      {/* Preview Modal */}
      <Modal
        opened={showPreview}
        onClose={() => setShowPreview(false)}
        title="Report Preview"
        size="xl"
      >
        {previewData && (
          <Stack gap="md">
            <Alert icon={<IconInfoCircle size={16} />} color="blue">
              This is a preview with sample data. The actual report will contain real data from your system.
            </Alert>
            
            <Table>
              <Table.Thead>
                <Table.Tr>
                  {Object.keys(previewData[0] || {}).map(key => {
                    const field = AVAILABLE_FIELDS.find(f => f.id === key);
                    return (
                      <Table.Th key={key}>
                        {field?.name || key}
                      </Table.Th>
                    );
                  })}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {previewData.map((row, index) => (
                  <Table.Tr key={index}>
                    {Object.values(row).map((value: string | number, cellIndex) => (
                      <Table.Td key={cellIndex}>
                        {typeof value === 'string' && value.includes('$') ? (
                          <Text c="green" fw={500}>${value.replace('$', '')}</Text>
                        ) : (
                          <Text>{value}</Text>
                        )}
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>

            <Group justify="flex-end">
              <Button variant="light" onClick={() => setShowPreview(false)}>
                Close
              </Button>
              <Button leftSection={<IconDownload size={16} />}>
                Export to CSV
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
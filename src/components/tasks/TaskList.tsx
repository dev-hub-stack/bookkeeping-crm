'use client';

import { useState, useMemo } from 'react';
import { 
  Table, 
  Text, 
  Badge, 
  Group, 
  ActionIcon, 
  Avatar,
  Tooltip,
  TextInput,
  Select,
  MultiSelect,
  Paper,
  Stack,
  Checkbox,
  Menu,
  Button,
  ScrollArea
} from '@mantine/core';
import { 
  IconSearch, 
  IconFilter, 
  IconSortAscending, 
  IconSortDescending,
  IconDots,
  IconEdit,
  IconTrash,
  IconCopy,
  IconCalendar,
  IconClock,
  IconUser
} from '@tabler/icons-react';
import { Task, User, Company } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskListProps {
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskClick: (task: Task) => void;
  onTaskEdit: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  onTaskDuplicate: (task: Task) => void;
}

interface FilterState {
  search: string;
  status: string[];
  priority: string[];
  type: string[];
  assignee: string[];
  company: string[];
}

type SortField = 'title' | 'dueDate' | 'priority' | 'status' | 'assignee' | 'company';
type SortDirection = 'asc' | 'desc';

export function TaskList({ 
  tasks, 
  users, 
  companies, 
  onTaskClick, 
  onTaskEdit, 
  onTaskDelete, 
  onTaskDuplicate 
}: TaskListProps) {
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: [],
    priority: [],
    type: [],
    assignee: [],
    company: []
  });

  const priorityColors = {
    low: 'gray',
    medium: 'blue',
    high: 'orange',
    urgent: 'red'
  };

  const statusColors = {
    not_started: 'gray',
    in_progress: 'blue',
    pending_client: 'yellow',
    completed: 'green',
    cancelled: 'red'
  };

  const typeColors = {
    bookkeeping: 'blue',
    tax_prep: 'green',
    payroll: 'purple',
    cleanup: 'orange',
    setup: 'teal',
    consultation: 'pink'
  };

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks;

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply other filters
    if (filters.status.length > 0) {
      filtered = filtered.filter(task => filters.status.includes(task.status));
    }
    if (filters.priority.length > 0) {
      filtered = filtered.filter(task => filters.priority.includes(task.priority));
    }
    if (filters.type.length > 0) {
      filtered = filtered.filter(task => filters.type.includes(task.type));
    }
    if (filters.assignee.length > 0) {
      filtered = filtered.filter(task => filters.assignee.includes(task.assignedUserId));
    }
    if (filters.company.length > 0) {
      filtered = filtered.filter(task => filters.company.includes(task.companyId));
    }

    // Sort tasks
    const sorted = [...filtered].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'dueDate':
          aValue = a.dueDate.getTime();
          bValue = b.dueDate.getTime();
          break;
        case 'priority':
          const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'assignee':
          const aUser = users.find(u => u.id === a.assignedUserId);
          const bUser = users.find(u => u.id === b.assignedUserId);
          aValue = aUser ? `${aUser.firstName} ${aUser.lastName}` : '';
          bValue = bUser ? `${bUser.firstName} ${bUser.lastName}` : '';
          break;
        case 'company':
          const aCompany = companies.find(c => c.id === a.companyId);
          const bCompany = companies.find(c => c.id === b.companyId);
          aValue = aCompany?.name || '';
          bValue = bCompany?.name || '';
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [tasks, filters, sortField, sortDirection, users, companies]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTasks(filteredAndSortedTasks.map(task => task.id));
    } else {
      setSelectedTasks([]);
    }
  };

  const handleSelectTask = (taskId: string, checked: boolean) => {
    if (checked) {
      setSelectedTasks(prev => [...prev, taskId]);
    } else {
      setSelectedTasks(prev => prev.filter(id => id !== taskId));
    }
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <Table.Th style={{ cursor: 'pointer' }} onClick={() => handleSort(field)}>
      <Group gap="xs">
        {children}
        {sortField === field && (
          sortDirection === 'asc' ? 
            <IconSortAscending size={14} /> : 
            <IconSortDescending size={14} />
        )}
      </Group>
    </Table.Th>
  );

  return (
    <Stack>
      {/* Filters */}
      <Paper p="md" withBorder>
        <Group justify="space-between" mb={showFilters ? "md" : 0}>
          <Group>
            <TextInput
              placeholder="Search tasks..."
              leftSection={<IconSearch size={16} />}
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              style={{ width: '300px' }}
            />
            
            <Button
              variant={showFilters ? 'filled' : 'light'}
              leftSection={<IconFilter size={16} />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </Button>
          </Group>

          {selectedTasks.length > 0 && (
            <Group>
              <Text size="sm" c="dimmed">
                {selectedTasks.length} selected
              </Text>
              <Button variant="light" size="sm">
                Bulk Actions
              </Button>
            </Group>
          )}
        </Group>

        {showFilters && (
          <Group>
            <MultiSelect
              placeholder="Status"
              data={[
                { value: 'not_started', label: 'Not Started' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'pending_client', label: 'Pending Client' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' }
              ]}
              value={filters.status}
              onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
              style={{ width: '200px' }}
            />

            <MultiSelect
              placeholder="Priority"
              data={[
                { value: 'urgent', label: 'Urgent' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' }
              ]}
              value={filters.priority}
              onChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}
              style={{ width: '150px' }}
            />

            <MultiSelect
              placeholder="Type"
              data={[
                { value: 'bookkeeping', label: 'Bookkeeping' },
                { value: 'tax_prep', label: 'Tax Prep' },
                { value: 'payroll', label: 'Payroll' },
                { value: 'cleanup', label: 'Cleanup' },
                { value: 'setup', label: 'Setup' },
                { value: 'consultation', label: 'Consultation' }
              ]}
              value={filters.type}
              onChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
              style={{ width: '150px' }}
            />

            <MultiSelect
              placeholder="Assignee"
              data={users.map(user => ({
                value: user.id,
                label: `${user.firstName} ${user.lastName}`
              }))}
              value={filters.assignee}
              onChange={(value) => setFilters(prev => ({ ...prev, assignee: value }))}
              style={{ width: '200px' }}
            />

            <MultiSelect
              placeholder="Company"
              data={companies.map(company => ({
                value: company.id,
                label: company.name
              }))}
              value={filters.company}
              onChange={(value) => setFilters(prev => ({ ...prev, company: value }))}
              style={{ width: '200px' }}
            />
          </Group>
        )}
      </Paper>

      {/* Task Table */}
      <Paper withBorder>
        <ScrollArea>
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>
                  <Checkbox
                    checked={selectedTasks.length === filteredAndSortedTasks.length && filteredAndSortedTasks.length > 0}
                    indeterminate={selectedTasks.length > 0 && selectedTasks.length < filteredAndSortedTasks.length}
                    onChange={(e) => handleSelectAll(e.currentTarget.checked)}
                  />
                </Table.Th>
                <SortableHeader field="title">Task</SortableHeader>
                <SortableHeader field="status">Status</SortableHeader>
                <SortableHeader field="priority">Priority</SortableHeader>
                <Table.Th>Type</Table.Th>
                <SortableHeader field="assignee">Assignee</SortableHeader>
                <SortableHeader field="company">Company</SortableHeader>
                <SortableHeader field="dueDate">Due Date</SortableHeader>
                <Table.Th>Hours</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredAndSortedTasks.map((task) => {
                const user = users.find(u => u.id === task.assignedUserId);
                const company = companies.find(c => c.id === task.companyId);
                const isSelected = selectedTasks.includes(task.id);
                const isOverdue = dayjs(task.dueDate).isBefore(dayjs(), 'day') && task.status !== 'completed';

                return (
                  <Table.Tr 
                    key={task.id}
                    style={{ 
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'var(--mantine-color-blue-0)' : undefined
                    }}
                    onClick={() => onTaskClick(task)}
                  >
                    <Table.Td onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected}
                        onChange={(e) => handleSelectTask(task.id, e.currentTarget.checked)}
                      />
                    </Table.Td>
                    
                    <Table.Td>
                      <Stack gap="xs">
                        <Group gap="xs">
                          <Text fw={500} size="sm" lineClamp={1}>
                            {task.title}
                          </Text>
                          {task.isRecurring && (
                            <Badge size="xs" variant="outline" color="blue">
                              Recurring
                            </Badge>
                          )}
                        </Group>
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {task.description}
                        </Text>
                      </Stack>
                    </Table.Td>
                    
                    <Table.Td>
                      <Badge color={statusColors[task.status]} variant="light">
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </Table.Td>
                    
                    <Table.Td>
                      <Badge color={priorityColors[task.priority]}>
                        {task.priority}
                      </Badge>
                    </Table.Td>
                    
                    <Table.Td>
                      <Badge color={typeColors[task.type]} variant="light">
                        {task.type.replace('_', ' ')}
                      </Badge>
                    </Table.Td>
                    
                    <Table.Td>
                      <Group gap="xs">
                        <Avatar size="sm" radius="xl">
                          {user ? `${user.firstName[0]}${user.lastName[0]}` : '?'}
                        </Avatar>
                        <Text size="sm">
                          {user ? `${user.firstName} ${user.lastName}` : 'Unassigned'}
                        </Text>
                      </Group>
                    </Table.Td>
                    
                    <Table.Td>
                      <Text size="sm" truncate>
                        {company?.name || 'No company'}
                      </Text>
                    </Table.Td>
                    
                    <Table.Td>
                      <Group gap="xs">
                        <IconCalendar size={14} />
                        <Text 
                          size="sm" 
                          c={isOverdue ? 'red' : undefined}
                          fw={isOverdue ? 600 : undefined}
                        >
                          {dayjs(task.dueDate).format('MMM D, YYYY')}
                        </Text>
                      </Group>
                    </Table.Td>
                    
                    <Table.Td>
                      <Group gap="xs">
                        <IconClock size={14} />
                        <Text size="sm">
                          {task.actualHours}/{task.estimatedHours}h
                        </Text>
                      </Group>
                    </Table.Td>
                    
                    <Table.Td onClick={(e) => e.stopPropagation()}>
                      <Menu>
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray">
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item 
                            leftSection={<IconEdit size={14} />}
                            onClick={() => onTaskEdit(task)}
                          >
                            Edit
                          </Menu.Item>
                          <Menu.Item 
                            leftSection={<IconCopy size={14} />}
                            onClick={() => onTaskDuplicate(task)}
                          >
                            Duplicate
                          </Menu.Item>
                          <Menu.Divider />
                          <Menu.Item 
                            leftSection={<IconTrash size={14} />}
                            color="red"
                            onClick={() => onTaskDelete(task.id)}
                          >
                            Delete
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
          
          {filteredAndSortedTasks.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <Text c="dimmed">No tasks found matching your criteria</Text>
            </div>
          )}
        </ScrollArea>
      </Paper>
    </Stack>
  );
}
'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  Stack,
  Group,
  TextInput,
  Select,
  MultiSelect,
  Button,
  Collapse,
  Text,
  Badge,
  ActionIcon,
  Divider,
  Paper,
  ScrollArea,
  Highlight,
  Avatar,
  Box,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import {
  IconSearch,
  IconFilter,
  IconChevronDown,
  IconChevronUp,
  IconX,
  IconMail,
  IconPhone,
  IconMessage,
  IconUsers,
  IconCalendar,
} from '@tabler/icons-react';
import { Communication, Client, Company, Task, User } from '@/lib/sample-data/types';

interface CommunicationSearchProps {
  communications: Communication[];
  clients: Client[];
  companies: Company[];
  tasks: Task[];
  users: User[];
  onResultSelect?: (communication: Communication) => void;
  className?: string;
}

interface SearchFilters {
  query: string;
  types: string[];
  directions: string[];
  clientIds: string[];
  companyIds: string[];
  userIds: string[];
  dateFrom: Date | null;
  dateTo: Date | null;
  hasAttachments: boolean | null;
}

interface CommunicationWithContext extends Communication {
  client?: Client;
  company?: Company;
  task?: Task;
  user?: User;
}

export function CommunicationSearch({
  communications,
  clients,
  companies,
  tasks,
  users,
  onResultSelect,
  className,
}: CommunicationSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    types: [],
    directions: [],
    clientIds: [],
    companyIds: [],
    userIds: [],
    dateFrom: null,
    dateTo: null,
    hasAttachments: null,
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Enhance communications with context data
  const communicationsWithContext = useMemo(() => {
    return communications.map((comm): CommunicationWithContext => ({
      ...comm,
      client: clients.find(c => c.id === comm.clientId),
      company: companies.find(c => c.id === comm.companyId),
      task: tasks.find(t => t.id === comm.taskId),
      user: users.find(u => u.id === comm.userId),
    }));
  }, [communications, clients, companies, tasks, users]);

  // Filter and search communications
  const searchResults = useMemo(() => {
    let filtered = communicationsWithContext;

    // Text search
    if (filters.query.trim()) {
      const query = filters.query.toLowerCase();
      filtered = filtered.filter(comm =>
        comm.subject?.toLowerCase().includes(query) ||
        comm.body.toLowerCase().includes(query) ||
        comm.client?.name.toLowerCase().includes(query) ||
        comm.company?.name.toLowerCase().includes(query) ||
        comm.user?.firstName.toLowerCase().includes(query) ||
        comm.user?.lastName.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (filters.types.length > 0) {
      filtered = filtered.filter(comm => filters.types.includes(comm.type));
    }

    // Direction filter
    if (filters.directions.length > 0) {
      filtered = filtered.filter(comm => filters.directions.includes(comm.direction));
    }

    // Client filter
    if (filters.clientIds.length > 0) {
      filtered = filtered.filter(comm => comm.clientId && filters.clientIds.includes(comm.clientId));
    }

    // Company filter
    if (filters.companyIds.length > 0) {
      filtered = filtered.filter(comm => comm.companyId && filters.companyIds.includes(comm.companyId));
    }

    // User filter
    if (filters.userIds.length > 0) {
      filtered = filtered.filter(comm => filters.userIds.includes(comm.userId));
    }

    // Date range filter
    if (filters.dateFrom) {
      filtered = filtered.filter(comm => new Date(comm.createdAt) >= filters.dateFrom!);
    }
    if (filters.dateTo) {
      filtered = filtered.filter(comm => new Date(comm.createdAt) <= filters.dateTo!);
    }

    // Sort by relevance (most recent first for now)
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [communicationsWithContext, filters]);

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

  const clearFilters = () => {
    setFilters({
      query: '',
      types: [],
      directions: [],
      clientIds: [],
      companyIds: [],
      userIds: [],
      dateFrom: null,
      dateTo: null,
      hasAttachments: null,
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.query.trim() ||
      filters.types.length > 0 ||
      filters.directions.length > 0 ||
      filters.clientIds.length > 0 ||
      filters.companyIds.length > 0 ||
      filters.userIds.length > 0 ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.hasAttachments !== null
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <Card withBorder className={className}>
      <Stack gap="md">
        {/* Search Header */}
        <Group justify="space-between">
          <Text fw={600} size="lg">Search Communications</Text>
          {hasActiveFilters() && (
            <Button variant="light" size="xs" onClick={clearFilters}>
              Clear All
            </Button>
          )}
        </Group>

        {/* Basic Search */}
        <TextInput
          placeholder="Search messages, subjects, clients..."
          leftSection={<IconSearch size={16} />}
          value={filters.query}
          onChange={(e) => setFilters(prev => ({ ...prev, query: e.currentTarget.value }))}
          rightSection={
            <ActionIcon
              variant="subtle"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <IconFilter size={16} />
            </ActionIcon>
          }
        />

        {/* Advanced Filters */}
        <Collapse in={showAdvancedFilters}>
          <Paper p="md" bg="gray.0">
            <Stack gap="md">
              <Group grow>
                <MultiSelect
                  label="Communication Type"
                  placeholder="All types"
                  data={[
                    { value: 'email', label: 'Email' },
                    { value: 'sms', label: 'SMS' },
                    { value: 'call', label: 'Call' },
                    { value: 'chat', label: 'Chat' },
                    { value: 'portal', label: 'Portal' },
                  ]}
                  value={filters.types}
                  onChange={(value) => setFilters(prev => ({ ...prev, types: value }))}
                />
                <MultiSelect
                  label="Direction"
                  placeholder="All directions"
                  data={[
                    { value: 'inbound', label: 'Received' },
                    { value: 'outbound', label: 'Sent' },
                  ]}
                  value={filters.directions}
                  onChange={(value) => setFilters(prev => ({ ...prev, directions: value }))}
                />
              </Group>

              <Group grow>
                <MultiSelect
                  label="Clients"
                  placeholder="All clients"
                  data={clients.map(client => ({
                    value: client.id,
                    label: client.name,
                  }))}
                  value={filters.clientIds}
                  onChange={(value) => setFilters(prev => ({ ...prev, clientIds: value }))}
                  searchable
                />
                <MultiSelect
                  label="Companies"
                  placeholder="All companies"
                  data={companies.map(company => ({
                    value: company.id,
                    label: company.name,
                  }))}
                  value={filters.companyIds}
                  onChange={(value) => setFilters(prev => ({ ...prev, companyIds: value }))}
                  searchable
                />
              </Group>

              <Group grow>
                <DatePickerInput
                  label="From Date"
                  placeholder="Select start date"
                  value={filters.dateFrom}
                  onChange={(value) => setFilters(prev => ({ ...prev, dateFrom: value }))}
                  leftSection={<IconCalendar size={16} />}
                />
                <DatePickerInput
                  label="To Date"
                  placeholder="Select end date"
                  value={filters.dateTo}
                  onChange={(value) => setFilters(prev => ({ ...prev, dateTo: value }))}
                  leftSection={<IconCalendar size={16} />}
                />
              </Group>

              <MultiSelect
                label="Team Members"
                placeholder="All team members"
                data={users.map(user => ({
                  value: user.id,
                  label: `${user.firstName} ${user.lastName}`,
                }))}
                value={filters.userIds}
                onChange={(value) => setFilters(prev => ({ ...prev, userIds: value }))}
                searchable
              />
            </Stack>
          </Paper>
        </Collapse>

        {/* Results Summary */}
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
          </Text>
          <ActionIcon
            variant="subtle"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            {showAdvancedFilters ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
          </ActionIcon>
        </Group>

        {/* Search Results */}
        <ScrollArea h={400}>
          <Stack gap="xs">
            {searchResults.map((comm) => (
              <Paper
                key={comm.id}
                p="md"
                withBorder
                style={{ cursor: 'pointer' }}
                onClick={() => onResultSelect?.(comm)}
              >
                <Group justify="space-between" align="flex-start">
                  <Group align="flex-start" gap="sm" style={{ flex: 1 }}>
                    <Avatar size="sm" color={getTypeColor(comm.type)}>
                      {getTypeIcon(comm.type)}
                    </Avatar>
                    
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Group justify="space-between" mb={4}>
                        <Text size="sm" fw={500} truncate>
                          {comm.client?.name || 'Unknown Client'}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {formatDate(comm.createdAt)}
                        </Text>
                      </Group>
                      
                      {comm.subject && (
                        <Highlight
                          highlight={filters.query}
                          size="sm"
                          c="dimmed"
                          truncate
                          mb={2}
                        >
                          {comm.subject}
                        </Highlight>
                      )}
                      
                      <Highlight
                        highlight={filters.query}
                        size="xs"
                        c="dimmed"
                        truncate
                        mb={8}
                      >
                        {comm.body}
                      </Highlight>
                      
                      <Group gap={4}>
                        <Badge size="xs" color={getTypeColor(comm.type)} variant="light">
                          {comm.type.toUpperCase()}
                        </Badge>
                        <Badge 
                          size="xs" 
                          color={comm.direction === 'inbound' ? 'green' : 'blue'} 
                          variant="light"
                        >
                          {comm.direction === 'inbound' ? 'IN' : 'OUT'}
                        </Badge>
                        {comm.company && (
                          <Badge size="xs" color="gray" variant="light">
                            {comm.company.name}
                          </Badge>
                        )}
                        {comm.user && (
                          <Badge size="xs" color="purple" variant="light">
                            {comm.user.firstName} {comm.user.lastName}
                          </Badge>
                        )}
                      </Group>
                    </Box>
                  </Group>
                </Group>
              </Paper>
            ))}
            
            {searchResults.length === 0 && hasActiveFilters() && (
              <Paper p="xl" bg="gray.0">
                <Stack align="center" gap="md">
                  <IconSearch size={48} color="var(--mantine-color-gray-4)" />
                  <div style={{ textAlign: 'center' }}>
                    <Text fw={500} mb={4}>No communications found</Text>
                    <Text size="sm" c="dimmed">
                      Try adjusting your search criteria or clearing filters
                    </Text>
                  </div>
                  <Button variant="light" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                </Stack>
              </Paper>
            )}
          </Stack>
        </ScrollArea>
      </Stack>
    </Card>
  );
}
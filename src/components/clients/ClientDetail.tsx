'use client';

import { useState, useEffect } from 'react';
import {
  Stack,
  Group,
  Text,
  Card,
  Badge,
  Button,
  Avatar,
  Tabs,
  Table,
  ActionIcon,
  Tooltip,
  Box,
  Divider,
  Timeline,
  Paper,
  Loader,
  Center,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconEdit,
  IconBuilding,
  IconMail,
  IconPhone,
  IconCalendar,
  IconClock,
  IconMessage,
  IconFileText,
  IconPlus,
} from '@tabler/icons-react';
import { Client, Company, Communication, Task } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface ClientDetailProps {
  client: Client;
  onBack: () => void;
  onEdit: () => void;
  onAddCompany: () => void;
}

export function ClientDetail({ client, onBack, onEdit, onAddCompany }: ClientDetailProps) {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('overview');

  useEffect(() => {
    loadClientData();
  }, [client.id]);

  const loadClientData = async () => {
    try {
      setLoading(true);
      const [companiesData, communicationsData, tasksData] = await Promise.all([
        MockAPI.getCompaniesByClientId(client.id),
        MockAPI.getCommunications({ clientId: client.id }),
        MockAPI.getTasks(),
      ]);
      
      setCompanies(companiesData);
      setCommunications(communicationsData);
      
      // Filter tasks for this client's companies
      const clientCompanyIds = companiesData.map(c => c.id);
      const clientTasks = tasksData.filter(task => clientCompanyIds.includes(task.companyId));
      setTasks(clientTasks);
    } catch (error) {
      console.error('Failed to load client data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'pending_client': return 'orange';
      case 'not_started': return 'gray';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  const formatCommunicationType = (type: string) => {
    switch (type) {
      case 'email': return 'Email';
      case 'sms': return 'SMS';
      case 'call': return 'Phone Call';
      case 'chat': return 'Chat';
      case 'portal': return 'Client Portal';
      default: return type;
    }
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between">
        <Group gap="md">
          <ActionIcon
            variant="light"
            size="lg"
            onClick={onBack}
          >
            <IconArrowLeft size={20} />
          </ActionIcon>
          <Group gap="sm">
            <Avatar
              size="lg"
              radius="xl"
              color="blue"
            >
              {client.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </Avatar>
            <Box>
              <Text size="xl" fw={600}>{client.name}</Text>
              <Text size="sm" c="dimmed">
                Client since {client.createdAt.toLocaleDateString()}
              </Text>
            </Box>
          </Group>
        </Group>
        <Button
          leftSection={<IconEdit size={16} />}
          onClick={onEdit}
        >
          Edit Client
        </Button>
      </Group>

      {/* Client Info Card */}
      <Card withBorder p="md">
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>Contact Information</Text>
          <Badge
            color={client.portalAccess ? 'green' : 'gray'}
            variant={client.portalAccess ? 'light' : 'outline'}
          >
            Portal {client.portalAccess ? 'Enabled' : 'Disabled'}
          </Badge>
        </Group>
        
        <Group gap="xl">
          <Group gap="xs">
            <IconMail size={16} />
            <Text>{client.email}</Text>
          </Group>
          <Group gap="xs">
            <IconPhone size={16} />
            <Text>{client.phone}</Text>
          </Group>
        </Group>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'overview')}>
        <Tabs.List>
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab value="companies">Companies ({companies.length})</Tabs.Tab>
          <Tabs.Tab value="tasks">Tasks ({tasks.length})</Tabs.Tab>
          <Tabs.Tab value="communications">Communications ({communications.length})</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="overview" pt="md">
          <Stack gap="md">
            {/* Quick Stats */}
            <Group gap="md">
              <Paper withBorder p="md" style={{ flex: 1 }}>
                <Group gap="xs">
                  <IconBuilding size={20} color="blue" />
                  <Box>
                    <Text size="xl" fw={600}>{companies.length}</Text>
                    <Text size="sm" c="dimmed">Companies</Text>
                  </Box>
                </Group>
              </Paper>
              
              <Paper withBorder p="md" style={{ flex: 1 }}>
                <Group gap="xs">
                  <IconFileText size={20} color="green" />
                  <Box>
                    <Text size="xl" fw={600}>{tasks.filter(t => t.status === 'completed').length}</Text>
                    <Text size="sm" c="dimmed">Completed Tasks</Text>
                  </Box>
                </Group>
              </Paper>
              
              <Paper withBorder p="md" style={{ flex: 1 }}>
                <Group gap="xs">
                  <IconClock size={20} color="orange" />
                  <Box>
                    <Text size="xl" fw={600}>{tasks.filter(t => t.status === 'in_progress').length}</Text>
                    <Text size="sm" c="dimmed">Active Tasks</Text>
                  </Box>
                </Group>
              </Paper>
              
              <Paper withBorder p="md" style={{ flex: 1 }}>
                <Group gap="xs">
                  <IconMessage size={20} color="purple" />
                  <Box>
                    <Text size="xl" fw={600}>{communications.length}</Text>
                    <Text size="sm" c="dimmed">Communications</Text>
                  </Box>
                </Group>
              </Paper>
            </Group>

            {/* Recent Activity */}
            <Card withBorder p="md">
              <Text size="lg" fw={600} mb="md">Recent Activity</Text>
              <Timeline active={-1}>
                {communications.slice(0, 5).map((comm, index) => (
                  <Timeline.Item
                    key={comm.id}
                    title={formatCommunicationType(comm.type)}
                    bullet={<IconMessage size={12} />}
                  >
                    <Text size="sm" c="dimmed" mb={4}>
                      {comm.createdAt.toLocaleDateString()} at {comm.createdAt.toLocaleTimeString()}
                    </Text>
                    <Text size="sm">
                      {comm.subject || comm.body.substring(0, 100)}
                      {comm.body.length > 100 && '...'}
                    </Text>
                  </Timeline.Item>
                ))}
              </Timeline>
            </Card>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="companies" pt="md">
          <Card withBorder>
            <Group justify="space-between" mb="md">
              <Text size="lg" fw={600}>Companies</Text>
              <Button
                size="sm"
                leftSection={<IconPlus size={16} />}
                onClick={onAddCompany}
              >
                Add Company
              </Button>
            </Group>
            
            {companies.length === 0 ? (
              <Center h={200}>
                <Stack align="center" gap="sm">
                  <IconBuilding size={48} color="gray" />
                  <Text c="dimmed">No companies added yet</Text>
                  <Button variant="light" onClick={onAddCompany}>
                    Add First Company
                  </Button>
                </Stack>
              </Center>
            ) : (
              <Table.ScrollContainer minWidth={600}>
                <Table verticalSpacing="sm">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Company Name</Table.Th>
                      <Table.Th>Industry</Table.Th>
                      <Table.Th>Work Day</Table.Th>
                      <Table.Th>Fiscal Year End</Table.Th>
                      <Table.Th>Actions</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {companies.map((company) => (
                      <Table.Tr key={company.id}>
                        <Table.Td>
                          <Text fw={500}>{company.name}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light">{company.industry}</Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text tt="capitalize">{company.workDay}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs">
                            <IconCalendar size={14} />
                            <Text size="sm">{company.fiscalYearEnd.toLocaleDateString()}</Text>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Tooltip label="Edit company">
                            <ActionIcon variant="light" size="sm">
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </Card>
        </Tabs.Panel>

        <Tabs.Panel value="tasks" pt="md">
          <Card withBorder>
            <Text size="lg" fw={600} mb="md">Tasks</Text>
            
            {tasks.length === 0 ? (
              <Center h={200}>
                <Stack align="center" gap="sm">
                  <IconFileText size={48} color="gray" />
                  <Text c="dimmed">No tasks found for this client</Text>
                </Stack>
              </Center>
            ) : (
              <Table.ScrollContainer minWidth={800}>
                <Table verticalSpacing="sm">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Task</Table.Th>
                      <Table.Th>Type</Table.Th>
                      <Table.Th>Priority</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th>Due Date</Table.Th>
                      <Table.Th>Hours</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {tasks.slice(0, 10).map((task) => (
                      <Table.Tr key={task.id}>
                        <Table.Td>
                          <Box>
                            <Text fw={500}>{task.title}</Text>
                            <Text size="xs" c="dimmed">{task.description}</Text>
                          </Box>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="outline" tt="capitalize">
                            {task.type.replace('_', ' ')}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={getPriorityColor(task.priority)} variant="light" tt="capitalize">
                            {task.priority}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={getStatusColor(task.status)} variant="light" tt="capitalize">
                            {task.status.replace('_', ' ')}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{task.dueDate.toLocaleDateString()}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{task.actualHours}h / {task.estimatedHours}h</Text>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </Card>
        </Tabs.Panel>

        <Tabs.Panel value="communications" pt="md">
          <Card withBorder>
            <Text size="lg" fw={600} mb="md">Communication History</Text>
            
            {communications.length === 0 ? (
              <Center h={200}>
                <Stack align="center" gap="sm">
                  <IconMessage size={48} color="gray" />
                  <Text c="dimmed">No communications found</Text>
                </Stack>
              </Center>
            ) : (
              <Stack gap="sm">
                {communications.slice(0, 10).map((comm) => (
                  <Paper key={comm.id} withBorder p="md">
                    <Group justify="space-between" mb="xs">
                      <Group gap="sm">
                        <Badge variant="light" tt="capitalize">
                          {formatCommunicationType(comm.type)}
                        </Badge>
                        <Badge
                          color={comm.direction === 'inbound' ? 'blue' : 'green'}
                          variant="outline"
                          tt="capitalize"
                        >
                          {comm.direction}
                        </Badge>
                      </Group>
                      <Text size="xs" c="dimmed">
                        {comm.createdAt.toLocaleDateString()} at {comm.createdAt.toLocaleTimeString()}
                      </Text>
                    </Group>
                    
                    {comm.subject && (
                      <Text fw={500} mb="xs">{comm.subject}</Text>
                    )}
                    
                    <Text size="sm" c="dimmed">
                      {comm.body}
                    </Text>
                  </Paper>
                ))}
              </Stack>
            )}
          </Card>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
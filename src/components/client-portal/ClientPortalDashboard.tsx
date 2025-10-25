'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  Text,
  Title,
  Badge,
  Progress,
  Stack,
  Group,
  Button,
  Paper,
  SimpleGrid,
  ActionIcon,
  Tooltip,
  Alert,
} from '@mantine/core';
import {
  IconFileText,
  IconMessage,
  IconCalendar,
  IconClock,
  IconCircleCheck,
  IconAlertCircle,
  IconDownload,
  IconUpload,
  IconEye,
} from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';

interface TaskStatus {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'waiting_client';
  dueDate: Date;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: Date;
  status: 'pending_review' | 'approved' | 'needs_revision';
  size: string;
}

interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  date: Date;
  unread: boolean;
}

export function ClientPortalDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskStatus[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading client data
    const loadClientData = async () => {
      // Mock data - in real implementation, this would come from API
      setTasks([
        {
          id: '1',
          title: 'Monthly Bookkeeping - December 2024',
          status: 'in_progress',
          dueDate: new Date('2025-01-15'),
          description: 'Complete monthly reconciliation and financial statements',
          priority: 'high',
        },
        {
          id: '2',
          title: 'Tax Document Collection',
          status: 'waiting_client',
          dueDate: new Date('2025-02-01'),
          description: 'Please upload your 1099s and other tax documents',
          priority: 'medium',
        },
        {
          id: '3',
          title: 'Quarterly Review Meeting',
          status: 'pending',
          dueDate: new Date('2025-01-30'),
          description: 'Schedule quarterly business review meeting',
          priority: 'medium',
        },
      ]);

      setDocuments([
        {
          id: '1',
          name: 'December Bank Statement.pdf',
          type: 'Bank Statement',
          uploadDate: new Date('2025-01-05'),
          status: 'approved',
          size: '2.3 MB',
        },
        {
          id: '2',
          name: 'Expense Receipts - Q4.zip',
          type: 'Receipts',
          uploadDate: new Date('2025-01-03'),
          status: 'pending_review',
          size: '15.7 MB',
        },
      ]);

      setMessages([
        {
          id: '1',
          from: 'Sarah Johnson (Your Bookkeeper)',
          subject: 'December Reconciliation Complete',
          preview: 'Hi! I&apos;ve completed your December reconciliation. Please review...',
          date: new Date('2025-01-08'),
          unread: true,
        },
        {
          id: '2',
          from: 'Mike Chen (Account Manager)',
          subject: 'Quarterly Review Scheduling',
          preview: 'Let&apos;s schedule your Q4 review meeting. I have availability...',
          date: new Date('2025-01-06'),
          unread: false,
        },
      ]);

      setLoading(false);
    };

    loadClientData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'green';
      case 'in_progress':
        return 'blue';
      case 'waiting_client':
        return 'orange';
      case 'pending':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <IconCircleCheck size={16} />;
      case 'in_progress':
        return <IconClock size={16} />;
      case 'waiting_client':
        return <IconAlertCircle size={16} />;
      default:
        return <IconClock size={16} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'yellow';
      case 'low':
        return 'green';
      default:
        return 'gray';
    }
  };

  if (loading) {
    return (
      <Container size="xl" py="xl">
        <Text>Loading your dashboard...</Text>
      </Container>
    );
  }

  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Welcome Header */}
        <div>
          <Title order={1} mb="xs">
            Welcome back, {user?.firstName || 'Client'}!
          </Title>
          <Text c="dimmed" size="lg">
            Here&apos;s an overview of your account and current projects
          </Text>
        </div>

        {/* Key Metrics */}
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
          <Card withBorder>
            <Group justify="space-between">
              <div>
                <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                  Active Tasks
                </Text>
                <Text fw={700} size="xl">
                  {tasks.filter(t => t.status !== 'completed').length}
                </Text>
              </div>
              <IconCalendar size={24} color="var(--mantine-color-blue-6)" />
            </Group>
          </Card>

          <Card withBorder>
            <Group justify="space-between">
              <div>
                <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                  Completion Rate
                </Text>
                <Text fw={700} size="xl">
                  {Math.round(completionRate)}%
                </Text>
              </div>
              <IconCircleCheck size={24} color="var(--mantine-color-green-6)" />
            </Group>
          </Card>

          <Card withBorder>
            <Group justify="space-between">
              <div>
                <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                  Documents
                </Text>
                <Text fw={700} size="xl">
                  {documents.length}
                </Text>
              </div>
              <IconFileText size={24} color="var(--mantine-color-orange-6)" />
            </Group>
          </Card>

          <Card withBorder>
            <Group justify="space-between">
              <div>
                <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                  Unread Messages
                </Text>
                <Text fw={700} size="xl">
                  {messages.filter(m => m.unread).length}
                </Text>
              </div>
              <IconMessage size={24} color="var(--mantine-color-violet-6)" />
            </Group>
          </Card>
        </SimpleGrid>

        <Grid>
          {/* Current Tasks */}
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card withBorder h="100%">
              <Group justify="space-between" mb="md">
                <Title order={3}>Current Tasks</Title>
                <Button variant="light" size="sm">
                  View All
                </Button>
              </Group>

              <Stack gap="md">
                {tasks.map((task) => (
                  <Paper key={task.id} withBorder p="md">
                    <Group justify="space-between" mb="xs">
                      <Group gap="xs">
                        {getStatusIcon(task.status)}
                        <Text fw={500}>{task.title}</Text>
                      </Group>
                      <Group gap="xs">
                        <Badge color={getPriorityColor(task.priority)} size="sm">
                          {task.priority}
                        </Badge>
                        <Badge color={getStatusColor(task.status)} size="sm">
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </Group>
                    </Group>
                    <Text size="sm" c="dimmed" mb="xs">
                      {task.description}
                    </Text>
                    <Text size="xs" c="dimmed">
                      Due: {task.dueDate.toLocaleDateString()}
                    </Text>
                  </Paper>
                ))}
              </Stack>
            </Card>
          </Grid.Col>

          {/* Recent Messages */}
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card withBorder h="100%">
              <Group justify="space-between" mb="md">
                <Title order={3}>Recent Messages</Title>
                <Button variant="light" size="sm">
                  View All
                </Button>
              </Group>

              <Stack gap="md">
                {messages.map((message) => (
                  <Paper key={message.id} withBorder p="md">
                    <Group justify="space-between" mb="xs">
                      <Text fw={500} size="sm" lineClamp={1}>
                        {message.subject}
                      </Text>
                      {message.unread && (
                        <Badge color="blue" size="xs">
                          New
                        </Badge>
                      )}
                    </Group>
                    <Text size="xs" c="dimmed" mb="xs">
                      From: {message.from}
                    </Text>
                    <Text size="sm" c="dimmed" lineClamp={2} mb="xs">
                      {message.preview}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {message.date.toLocaleDateString()}
                    </Text>
                  </Paper>
                ))}
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>

        {/* Recent Documents */}
        <Card withBorder>
          <Group justify="space-between" mb="md">
            <Title order={3}>Recent Documents</Title>
            <Group>
              <Button variant="light" leftSection={<IconUpload size={16} />}>
                Upload Document
              </Button>
              <Button variant="light">
                View All
              </Button>
            </Group>
          </Group>

          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
            {documents.map((doc) => (
              <Paper key={doc.id} withBorder p="md">
                <Group justify="space-between" mb="xs">
                  <Group gap="xs">
                    <IconFileText size={20} />
                    <Text fw={500} size="sm" lineClamp={1}>
                      {doc.name}
                    </Text>
                  </Group>
                  <Group gap="xs">
                    <Tooltip label="View">
                      <ActionIcon variant="light" size="sm">
                        <IconEye size={14} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Download">
                      <ActionIcon variant="light" size="sm">
                        <IconDownload size={14} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Group>
                <Text size="xs" c="dimmed" mb="xs">
                  Type: {doc.type} • Size: {doc.size}
                </Text>
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">
                    {doc.uploadDate.toLocaleDateString()}
                  </Text>
                  <Badge
                    color={
                      doc.status === 'approved'
                        ? 'green'
                        : doc.status === 'needs_revision'
                        ? 'red'
                        : 'yellow'
                    }
                    size="xs"
                  >
                    {doc.status.replace('_', ' ')}
                  </Badge>
                </Group>
              </Paper>
            ))}
          </SimpleGrid>
        </Card>

        {/* Action Items Alert */}
        {tasks.some(task => task.status === 'waiting_client') && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            title="Action Required"
            color="orange"
          >
            You have {tasks.filter(task => task.status === 'waiting_client').length} task(s) waiting for your input. 
            Please review and take action to keep your bookkeeping on track.
          </Alert>
        )}
      </Stack>
    </Container>
  );
}
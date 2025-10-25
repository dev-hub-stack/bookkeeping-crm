'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  Text,
  Badge,
  Group,
  Stack,
  ActionIcon,
  Tabs,
  TextInput,
  Select,
  Button,
  Avatar,
  ScrollArea,
  Divider,
  Paper,
  Tooltip,
  Menu,
  UnstyledButton,
  Box,
  Indicator,
  Modal,
  Textarea,
  MultiSelect,
} from '@mantine/core';
import {
  IconSearch,
  IconFilter,
  IconMail,
  IconPhone,
  IconMessage,
  IconUsers,
  IconDots,
  IconCornerUpLeft,
  IconCornerUpRight,
  IconArchive,
  IconStar,
  IconStarFilled,
  IconPaperclip,
  IconClock,
  IconSend,
} from '@tabler/icons-react';
import { Communication, Client, Company, Task, User } from '@/lib/sample-data/types';
import { generateAllSampleData } from '@/lib/sample-data/generators';

interface CommunicationWithContext extends Communication {
  client?: Client;
  company?: Company;
  task?: Task;
  user?: User;
  isStarred?: boolean;
  isRead?: boolean;
  hasAttachments?: boolean;
}

interface CommunicationDashboardProps {
  className?: string;
}

export function CommunicationDashboard({ className }: CommunicationDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedCommunication, setSelectedCommunication] = useState<CommunicationWithContext | null>(null);
  
  // Modal states
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  
  // Form states
  const [composeForm, setComposeForm] = useState({
    to: [] as string[],
    subject: '',
    body: '',
    type: 'email' as Communication['type'],
  });
  const [replyForm, setReplyForm] = useState({
    body: '',
  });
  const [forwardForm, setForwardForm] = useState({
    to: [] as string[],
    body: '',
  });
  
  // Data state
  const [communications, setCommunications] = useState<CommunicationWithContext[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Initialize data
  useEffect(() => {
    const sampleData = generateAllSampleData();
    
    const enhanced = sampleData.communications.map((comm): CommunicationWithContext => ({
      ...comm,
      client: sampleData.clients.find(c => c.id === comm.clientId),
      company: sampleData.companies?.find(c => c.id === comm.companyId),
      task: sampleData.tasks?.find(t => t.id === comm.taskId),
      user: sampleData.users.find(u => u.id === comm.userId),
      isStarred: Math.random() > 0.8,
      isRead: Math.random() > 0.3,
      hasAttachments: Math.random() > 0.7,
    }));
    
    setCommunications(enhanced);
    setClients(sampleData.clients);
    setUsers(sampleData.users);
    setIsDataLoaded(true);
  }, []);

  // Filter communications based on active tab and search
  const filteredCommunications = (communications || []).filter(comm => {
    // Filter by tab
    if (activeTab === 'unread' && comm.isRead) return false;
    if (activeTab === 'starred' && !comm.isStarred) return false;
    if (activeTab === 'sent' && comm.direction !== 'outbound') return false;
    if (activeTab === 'received' && comm.direction !== 'inbound') return false;

    // Filter by type
    if (selectedType && comm.type !== selectedType) return false;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        comm.subject?.toLowerCase().includes(query) ||
        comm.body?.toLowerCase().includes(query) ||
        comm.client?.name?.toLowerCase().includes(query) ||
        comm.company?.name?.toLowerCase().includes(query)
      );
    }

    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const unreadCount = (communications || []).filter(c => !c.isRead).length;
  const starredCount = (communications || []).filter(c => c.isStarred).length;

  // Action handlers
  const handleCompose = () => {
    if (!isDataLoaded) return;
    setComposeForm({
      to: [],
      subject: '',
      body: '',
      type: 'email',
    });
    setShowComposeModal(true);
  };

  const handleReply = () => {
    if (!selectedCommunication || !isDataLoaded) return;
    setReplyForm({ body: '' });
    setShowReplyModal(true);
  };

  const handleForward = () => {
    if (!selectedCommunication || !isDataLoaded) return;
    setForwardForm({
      to: [],
      body: `---------- Forwarded message ----------\nFrom: ${selectedCommunication.user?.firstName} ${selectedCommunication.user?.lastName}\nDate: ${selectedCommunication.createdAt.toLocaleString()}\nSubject: ${selectedCommunication.subject || 'No subject'}\n\n${selectedCommunication.body}`,
    });
    setShowForwardModal(true);
  };

  const handleStar = (commId: string) => {
    setCommunications(prev => prev.map(comm => 
      comm.id === commId ? { ...comm, isStarred: !comm.isStarred } : comm
    ));
    if (selectedCommunication?.id === commId) {
      setSelectedCommunication(prev => prev ? { ...prev, isStarred: !prev.isStarred } : null);
    }
  };

  const handleArchive = (commId: string) => {
    setCommunications(prev => prev.filter(comm => comm.id !== commId));
    if (selectedCommunication?.id === commId) {
      setSelectedCommunication(null);
    }
  };

  const handleMarkAsRead = (commId: string) => {
    setCommunications(prev => prev.map(comm => 
      comm.id === commId ? { ...comm, isRead: true } : comm
    ));
    if (selectedCommunication?.id === commId) {
      setSelectedCommunication(prev => prev ? { ...prev, isRead: true } : null);
    }
  };

  const sendMessage = (type: 'compose' | 'reply' | 'forward') => {
    const newMessage: CommunicationWithContext = {
      id: Date.now().toString(),
      type: type === 'compose' ? composeForm.type : selectedCommunication?.type || 'email',
      direction: 'outbound',
      subject: type === 'compose' ? composeForm.subject : 
               type === 'reply' ? `Re: ${selectedCommunication?.subject || 'No subject'}` :
               `Fwd: ${selectedCommunication?.subject || 'No subject'}`,
      body: type === 'compose' ? composeForm.body :
            type === 'reply' ? replyForm.body :
            forwardForm.body,
      clientId: selectedCommunication?.clientId,
      companyId: selectedCommunication?.companyId,
      taskId: selectedCommunication?.taskId,
      userId: users[0]?.id || 'current-user',
      createdAt: new Date(),
      updatedAt: new Date(),
      client: selectedCommunication?.client,
      company: selectedCommunication?.company,
      task: selectedCommunication?.task,
      user: users[0],
      isStarred: false,
      isRead: true,
      hasAttachments: false,
    };

    setCommunications(prev => [newMessage, ...prev]);
    
    // Close modals and reset forms
    setShowComposeModal(false);
    setShowReplyModal(false);
    setShowForwardModal(false);
    setComposeForm({ to: [], subject: '', body: '', type: 'email' });
    setReplyForm({ body: '' });
    setForwardForm({ to: [], body: '' });
  };

  // Create recipient options for dropdowns
  const recipientOptions = [
    ...(clients || []).map(client => ({
      value: client.id,
      label: client.name,
      group: 'Clients',
    })),
    ...(users || []).map(user => ({
      value: user.id,
      label: `${user.firstName} ${user.lastName}`,
      group: 'Team Members',
    })),
  ];

  if (!isDataLoaded) {
    return (
      <Container size="xl" className={className}>
        <Text>Loading...</Text>
      </Container>
    );
  }

  return (
    <Container size="xl" className={className}>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Text size="xl" fw={600}>Communications</Text>
            <Text size="sm" c="dimmed">
              Manage all client communications in one place
            </Text>
          </div>
          <Group>
            <Button leftSection={<IconMail size={16} />} onClick={handleCompose}>
              Compose
            </Button>
            <Menu shadow="md" width={200}>
              <Menu.Target>
                <ActionIcon variant="light" size="lg">
                  <IconDots size={16} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconArchive size={14} />}>
                  Archive Selected
                </Menu.Item>
                <Menu.Item leftSection={<IconStar size={14} />}>
                  Star Selected
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item leftSection={<IconFilter size={14} />}>
                  Advanced Filters
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>

        {/* Search and Filters */}
        <Paper p="md" withBorder>
          <Group>
            <TextInput
              placeholder="Search communications..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              style={{ flex: 1 }}
            />
            <Select
              placeholder="All types"
              data={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS' },
                { value: 'call', label: 'Call' },
                { value: 'chat', label: 'Chat' },
                { value: 'portal', label: 'Portal' },
              ]}
              value={selectedType}
              onChange={(value) => setSelectedType(value)}
              clearable
              w={150}
            />
          </Group>
        </Paper>

        {/* Main Content */}
        <Grid>
          <Grid.Col span={{ base: 12, md: 4 }}>
            {/* Communication List */}
            <Card withBorder h={600}>
              <Card.Section p="md" withBorder>
                <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'all')}>
                  <Tabs.List>
                    <Tabs.Tab value="all">All</Tabs.Tab>
                    <Tabs.Tab value="unread">
                      <Group gap={4}>
                        Unread
                        {unreadCount > 0 && (
                          <Badge size="xs" color="red" variant="filled">
                            {unreadCount}
                          </Badge>
                        )}
                      </Group>
                    </Tabs.Tab>
                    <Tabs.Tab value="starred">
                      <Group gap={4}>
                        Starred
                        {starredCount > 0 && (
                          <Badge size="xs" color="yellow" variant="filled">
                            {starredCount}
                          </Badge>
                        )}
                      </Group>
                    </Tabs.Tab>
                  </Tabs.List>
                </Tabs>
              </Card.Section>

              <ScrollArea h={500}>
                <Stack gap={0}>
                  {filteredCommunications.map((comm) => (
                    <UnstyledButton
                      key={comm.id}
                      onClick={() => {
                        setSelectedCommunication(comm);
                        if (!comm.isRead) {
                          handleMarkAsRead(comm.id);
                        }
                      }}
                      p="md"
                      style={{
                        borderBottom: '1px solid var(--mantine-color-gray-2)',
                        backgroundColor: selectedCommunication?.id === comm.id 
                          ? 'var(--mantine-color-blue-0)' 
                          : comm.isRead 
                            ? 'transparent' 
                            : 'var(--mantine-color-gray-0)',
                      }}
                    >
                      <Group justify="space-between" align="flex-start">
                        <Group align="flex-start" gap="sm" style={{ flex: 1 }}>
                          <Indicator disabled={comm.isRead} color="blue" size={8}>
                            <Avatar size="sm" color={getTypeColor(comm.type)}>
                              {getTypeIcon(comm.type)}
                            </Avatar>
                          </Indicator>
                          
                          <Box style={{ flex: 1, minWidth: 0 }}>
                            <Group justify="space-between" mb={4}>
                              <Text size="sm" fw={comm.isRead ? 400 : 600} truncate>
                                {comm.client?.name || 'Unknown Client'}
                              </Text>
                              <Text size="xs" c="dimmed">
                                {formatTime(comm.createdAt)}
                              </Text>
                            </Group>
                            
                            {comm.subject && (
                              <Text size="sm" c="dimmed" truncate mb={2}>
                                {comm.subject}
                              </Text>
                            )}
                            
                            <Text size="xs" c="dimmed" truncate>
                              {comm.body}
                            </Text>
                            
                            <Group mt={4} gap={4}>
                              <Badge size="xs" color={getTypeColor(comm.type)} variant="light">
                                {comm.type.toUpperCase()}
                              </Badge>
                              {comm.direction === 'inbound' && (
                                <Badge size="xs" color="green" variant="light">
                                  IN
                                </Badge>
                              )}
                              {comm.direction === 'outbound' && (
                                <Badge size="xs" color="blue" variant="light">
                                  OUT
                                </Badge>
                              )}
                              {comm.hasAttachments && (
                                <IconPaperclip size={12} color="var(--mantine-color-gray-6)" />
                              )}
                              {comm.isStarred && (
                                <IconStarFilled size={12} color="var(--mantine-color-yellow-6)" />
                              )}
                            </Group>
                          </Box>
                        </Group>
                      </Group>
                    </UnstyledButton>
                  ))}
                </Stack>
              </ScrollArea>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 8 }}>
            {/* Communication Detail */}
            <Card withBorder h={600}>
              {selectedCommunication ? (
                <Stack h="100%">
                  {/* Header */}
                  <Group justify="space-between" p="md">
                    <Group>
                      <Avatar color={getTypeColor(selectedCommunication.type)}>
                        {getTypeIcon(selectedCommunication.type)}
                      </Avatar>
                      <div>
                        <Text fw={600}>{selectedCommunication.client?.name}</Text>
                        <Text size="sm" c="dimmed">
                          {selectedCommunication.company?.name}
                        </Text>
                      </div>
                    </Group>
                    
                    <Group>
                      <Tooltip label="Star">
                        <ActionIcon 
                          variant="light" 
                          color="yellow"
                          onClick={() => handleStar(selectedCommunication.id)}
                        >
                          {selectedCommunication.isStarred ? (
                            <IconStarFilled size={16} />
                          ) : (
                            <IconStar size={16} />
                          )}
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Reply">
                        <ActionIcon 
                          variant="light" 
                          color="blue"
                          onClick={handleReply}
                        >
                          <IconCornerUpLeft size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Forward">
                        <ActionIcon 
                          variant="light" 
                          color="green"
                          onClick={handleForward}
                        >
                          <IconCornerUpRight size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Archive">
                        <ActionIcon 
                          variant="light" 
                          color="gray"
                          onClick={() => handleArchive(selectedCommunication.id)}
                        >
                          <IconArchive size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Group>

                  <Divider />

                  {/* Content */}
                  <ScrollArea flex={1} p="md">
                    <Stack gap="md">
                      {selectedCommunication.subject && (
                        <div>
                          <Text size="sm" c="dimmed" mb={4}>Subject</Text>
                          <Text fw={600}>{selectedCommunication.subject}</Text>
                        </div>
                      )}
                      
                      <div>
                        <Group mb={8}>
                          <Text size="sm" c="dimmed">Message</Text>
                          <Badge size="xs" color={getTypeColor(selectedCommunication.type)}>
                            {selectedCommunication.type.toUpperCase()}
                          </Badge>
                          <Badge 
                            size="xs" 
                            color={selectedCommunication.direction === 'inbound' ? 'green' : 'blue'}
                          >
                            {selectedCommunication.direction.toUpperCase()}
                          </Badge>
                        </Group>
                        <Paper p="md" bg="gray.0">
                          <Text>{selectedCommunication.body}</Text>
                        </Paper>
                      </div>

                      {selectedCommunication.task && (
                        <div>
                          <Text size="sm" c="dimmed" mb={4}>Related Task</Text>
                          <Paper p="sm" withBorder>
                            <Text size="sm" fw={500}>{selectedCommunication.task.title}</Text>
                            <Text size="xs" c="dimmed">{selectedCommunication.task.description}</Text>
                          </Paper>
                        </div>
                      )}

                      <div>
                        <Text size="sm" c="dimmed" mb={4}>Details</Text>
                        <Group>
                          <Group gap={4}>
                            <IconClock size={14} />
                            <Text size="xs">
                              {selectedCommunication.createdAt.toLocaleString()}
                            </Text>
                          </Group>
                          <Group gap={4}>
                            <Text size="xs" c="dimmed">From:</Text>
                            <Text size="xs">{selectedCommunication.user?.firstName} {selectedCommunication.user?.lastName}</Text>
                          </Group>
                        </Group>
                      </div>
                    </Stack>
                  </ScrollArea>

                  {/* Actions */}
                  <Divider />
                  <Group p="md" justify="flex-end">
                    <Button 
                      variant="light" 
                      leftSection={<IconCornerUpLeft size={16} />}
                      onClick={handleReply}
                    >
                      Reply
                    </Button>
                    <Button 
                      leftSection={<IconCornerUpRight size={16} />}
                      onClick={handleForward}
                    >
                      Forward
                    </Button>
                  </Group>
                </Stack>
              ) : (
                <Stack align="center" justify="center" h="100%">
                  <IconMail size={48} color="var(--mantine-color-gray-4)" />
                  <Text c="dimmed">Select a communication to view details</Text>
                </Stack>
              )}
            </Card>
          </Grid.Col>
        </Grid>

        {/* Compose Modal */}
        <Modal
          opened={showComposeModal}
          onClose={() => setShowComposeModal(false)}
          title="Compose Message"
          size="lg"
        >
          <Stack gap="md">
            <Select
              label="Message Type"
              data={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS' },
                { value: 'chat', label: 'Internal Chat' },
                { value: 'portal', label: 'Client Portal' },
              ]}
              value={composeForm.type}
              onChange={(value) => setComposeForm(prev => ({ ...prev, type: value as Communication['type'] }))}
            />

            <MultiSelect
              label="To"
              placeholder="Select recipients"
              data={recipientOptions || []}
              value={composeForm.to}
              onChange={(value) => setComposeForm(prev => ({ ...prev, to: value }))}
              searchable
            />

            {composeForm.type === 'email' && (
              <TextInput
                label="Subject"
                placeholder="Enter subject"
                value={composeForm.subject}
                onChange={(e) => setComposeForm(prev => ({ ...prev, subject: e.currentTarget.value }))}
              />
            )}

            <Textarea
              label="Message"
              placeholder="Type your message..."
              value={composeForm.body}
              onChange={(e) => setComposeForm(prev => ({ ...prev, body: e.currentTarget.value }))}
              minRows={4}
              maxRows={8}
              autosize
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowComposeModal(false)}
              >
                Cancel
              </Button>
              <Button
                leftSection={<IconSend size={16} />}
                onClick={() => sendMessage('compose')}
                disabled={!composeForm.body.trim() || composeForm.to.length === 0}
              >
                Send
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Reply Modal */}
        <Modal
          opened={showReplyModal}
          onClose={() => setShowReplyModal(false)}
          title={`Reply to ${selectedCommunication?.client?.name || 'Unknown'}`}
          size="lg"
        >
          <Stack gap="md">
            {selectedCommunication && (
              <Paper p="md" bg="gray.0">
                <Text size="sm" c="dimmed" mb={4}>Original Message:</Text>
                <Text size="sm" lineClamp={3}>{selectedCommunication.body}</Text>
              </Paper>
            )}

            <Textarea
              label="Your Reply"
              placeholder="Type your reply..."
              value={replyForm.body}
              onChange={(e) => setReplyForm(prev => ({ ...prev, body: e.currentTarget.value }))}
              minRows={4}
              maxRows={8}
              autosize
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowReplyModal(false)}
              >
                Cancel
              </Button>
              <Button
                leftSection={<IconSend size={16} />}
                onClick={() => sendMessage('reply')}
                disabled={!replyForm.body.trim()}
              >
                Send Reply
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Forward Modal */}
        <Modal
          opened={showForwardModal}
          onClose={() => setShowForwardModal(false)}
          title="Forward Message"
          size="lg"
        >
          <Stack gap="md">
            <MultiSelect
              label="Forward To"
              placeholder="Select recipients"
              data={recipientOptions || []}
              value={forwardForm.to}
              onChange={(value) => setForwardForm(prev => ({ ...prev, to: value }))}
              searchable
            />

            <Textarea
              label="Message"
              placeholder="Add a note (optional)"
              value={forwardForm.body}
              onChange={(e) => setForwardForm(prev => ({ ...prev, body: e.currentTarget.value }))}
              minRows={6}
              maxRows={10}
              autosize
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowForwardModal(false)}
              >
                Cancel
              </Button>
              <Button
                leftSection={<IconSend size={16} />}
                onClick={() => sendMessage('forward')}
                disabled={forwardForm.to.length === 0}
              >
                Forward
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}
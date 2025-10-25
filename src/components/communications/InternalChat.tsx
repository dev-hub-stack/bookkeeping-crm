'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  TextInput,
  ActionIcon,
  Avatar,
  Paper,
  ScrollArea,
  Badge,
  Menu,
  Divider,
  Button,
  Tabs,
  UnstyledButton,
  Box,
  Indicator,
  FileInput,
  Tooltip,
  Modal,
  Select,
  Textarea,
} from '@mantine/core';
import {
  IconSend,
  IconPaperclip,
  IconSearch,
  IconPlus,
  IconDots,
  IconUsers,
  IconHash,
  IconAt,
  IconPhone,
  IconVideo,
  IconScreenShare,
  IconMicrophone,
  IconSettings,
  IconPin,
  IconStar,
  IconEdit,
  IconTrash,
} from '@tabler/icons-react';
import { User } from '@/lib/sample-data/types';
import { generateUsers } from '@/lib/sample-data/generators';

interface ChatMessage {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  type: 'text' | 'file' | 'system';
  attachments?: ChatAttachment[];
  mentions?: string[];
  replyTo?: string;
  isPinned?: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

interface ChatAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

interface ChatChannel {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private' | 'direct';
  members: string[];
  isArchived: boolean;
  lastActivity: Date;
  unreadCount: number;
  createdBy: string;
  createdAt: Date;
}

interface InternalChatProps {
  className?: string;
}

export function InternalChat({ className }: InternalChatProps) {
  const [users] = useState<User[]>(() => generateUsers(8));
  const [activeChannelId, setActiveChannelId] = useState<string>('general');
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChannelModal, setShowNewChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDescription, setNewChannelDescription] = useState('');
  const [newChannelType, setNewChannelType] = useState<'public' | 'private'>('public');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sample channels
  const [channels, setChannels] = useState<ChatChannel[]>([
    {
      id: 'general',
      name: 'general',
      description: 'General team discussions',
      type: 'public',
      members: users.map(u => u.id),
      isArchived: false,
      lastActivity: new Date(),
      unreadCount: 3,
      createdBy: users[0].id,
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 'bookkeeping-team',
      name: 'bookkeeping-team',
      description: 'Bookkeeping team coordination',
      type: 'public',
      members: users.filter(u => u.role === 'bookkeeper').map(u => u.id),
      isArchived: false,
      lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
      unreadCount: 1,
      createdBy: users[0].id,
      createdAt: new Date('2024-01-05'),
    },
    {
      id: 'managers',
      name: 'managers',
      description: 'Management discussions',
      type: 'private',
      members: users.filter(u => u.role === 'manager' || u.role === 'firm_admin').map(u => u.id),
      isArchived: false,
      lastActivity: new Date(Date.now() - 24 * 60 * 60 * 1000),
      unreadCount: 0,
      createdBy: users[0].id,
      createdAt: new Date('2024-01-03'),
    },
  ]);

  // Sample messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      channelId: 'general',
      userId: users[1].id,
      content: 'Good morning everyone! Ready for another productive day?',
      type: 'text',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: '2',
      channelId: 'general',
      userId: users[2].id,
      content: 'Morning! Just finished the monthly reconciliation for Acme Corp. All looks good!',
      type: 'text',
      createdAt: new Date(Date.now() - 90 * 60 * 1000),
    },
    {
      id: '3',
      channelId: 'general',
      userId: users[0].id,
      content: 'Great work! Can you share the summary report in the client portal?',
      type: 'text',
      replyTo: '2',
      createdAt: new Date(Date.now() - 85 * 60 * 1000),
    },
    {
      id: '4',
      channelId: 'bookkeeping-team',
      userId: users[3].id,
      content: 'Quick reminder: Tax season prep meeting at 2 PM today',
      type: 'text',
      isPinned: true,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      id: '5',
      channelId: 'general',
      userId: users[4].id,
      content: 'Has anyone worked with the new client, Green Valley LLC? Need some context on their industry.',
      type: 'text',
      createdAt: new Date(Date.now() - 30 * 60 * 1000),
    },
  ]);

  const activeChannel = channels.find(c => c.id === activeChannelId);
  const channelMessages = messages
    .filter(m => m.channelId === activeChannelId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const currentUser = users[0]; // Assume first user is current user

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages]);

  const sendMessage = () => {
    if (!messageInput.trim() || !activeChannel) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      channelId: activeChannelId,
      userId: currentUser.id,
      content: messageInput,
      type: 'text',
      createdAt: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setMessageInput('');

    // Update channel last activity
    setChannels(prev => prev.map(channel => 
      channel.id === activeChannelId 
        ? { ...channel, lastActivity: new Date() }
        : channel
    ));
  };

  const createChannel = () => {
    if (!newChannelName.trim()) return;

    const newChannel: ChatChannel = {
      id: newChannelName.toLowerCase().replace(/\s+/g, '-'),
      name: newChannelName,
      description: newChannelDescription,
      type: newChannelType,
      members: newChannelType === 'public' ? users.map(u => u.id) : selectedMembers,
      isArchived: false,
      lastActivity: new Date(),
      unreadCount: 0,
      createdBy: currentUser.id,
      createdAt: new Date(),
    };

    setChannels(prev => [...prev, newChannel]);
    setShowNewChannelModal(false);
    setNewChannelName('');
    setNewChannelDescription('');
    setSelectedMembers([]);
    setActiveChannelId(newChannel.id);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);
    
    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 24 * 60) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getUserById = (userId: string) => users.find(u => u.id === userId);

  const filteredChannels = channels.filter(channel =>
    !searchQuery || channel.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card withBorder className={className} h={600}>
      <Group h="100%" align="stretch" gap={0}>
        {/* Sidebar */}
        <Box w={280} style={{ borderRight: '1px solid var(--mantine-color-gray-3)' }}>
          <Stack gap={0} h="100%">
            {/* Sidebar Header */}
            <Group p="md" justify="space-between" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
              <Text fw={600}>Team Chat</Text>
              <Group gap="xs">
                <Tooltip label="New channel">
                  <ActionIcon
                    variant="light"
                    size="sm"
                    onClick={() => setShowNewChannelModal(true)}
                  >
                    <IconPlus size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Settings">
                  <ActionIcon variant="light" size="sm">
                    <IconSettings size={14} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Group>

            {/* Search */}
            <Box p="md">
              <TextInput
                placeholder="Search channels..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
                size="sm"
              />
            </Box>

            {/* Channels List */}
            <ScrollArea flex={1} px="md">
              <Stack gap="xs">
                <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb="xs">
                  Channels
                </Text>
                {filteredChannels.map((channel) => (
                  <UnstyledButton
                    key={channel.id}
                    onClick={() => setActiveChannelId(channel.id)}
                    p="xs"
                    style={{
                      borderRadius: 'var(--mantine-radius-sm)',
                      backgroundColor: activeChannelId === channel.id 
                        ? 'var(--mantine-color-blue-0)' 
                        : 'transparent',
                    }}
                  >
                    <Group justify="space-between">
                      <Group gap="xs">
                        {channel.type === 'private' ? (
                          <IconUsers size={16} color="var(--mantine-color-gray-6)" />
                        ) : (
                          <IconHash size={16} color="var(--mantine-color-gray-6)" />
                        )}
                        <Text size="sm" fw={activeChannelId === channel.id ? 600 : 400}>
                          {channel.name}
                        </Text>
                      </Group>
                      {channel.unreadCount > 0 && (
                        <Badge size="xs" color="red" variant="filled">
                          {channel.unreadCount}
                        </Badge>
                      )}
                    </Group>
                  </UnstyledButton>
                ))}
              </Stack>
            </ScrollArea>

            {/* Online Users */}
            <Box p="md" style={{ borderTop: '1px solid var(--mantine-color-gray-3)' }}>
              <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb="xs">
                Online ({users.length})
              </Text>
              <Stack gap="xs">
                {users.slice(0, 4).map((user) => (
                  <Group key={user.id} gap="xs">
                    <Indicator color="green" size={8} offset={2}>
                      <Avatar size="sm" color="blue">
                        {user.firstName[0]}{user.lastName[0]}
                      </Avatar>
                    </Indicator>
                    <Text size="sm" truncate>
                      {user.firstName} {user.lastName}
                    </Text>
                  </Group>
                ))}
                {users.length > 4 && (
                  <Text size="xs" c="dimmed">
                    +{users.length - 4} more
                  </Text>
                )}
              </Stack>
            </Box>
          </Stack>
        </Box>

        {/* Chat Area */}
        <Stack flex={1} gap={0} h="100%">
          {/* Chat Header */}
          {activeChannel && (
            <Group p="md" justify="space-between" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
              <div>
                <Group gap="xs">
                  {activeChannel.type === 'private' ? (
                    <IconUsers size={20} />
                  ) : (
                    <IconHash size={20} />
                  )}
                  <Text fw={600}>{activeChannel.name}</Text>
                  <Badge size="xs" variant="light">
                    {activeChannel.members.length} member{activeChannel.members.length !== 1 ? 's' : ''}
                  </Badge>
                </Group>
                {activeChannel.description && (
                  <Text size="sm" c="dimmed">
                    {activeChannel.description}
                  </Text>
                )}
              </div>
              <Group gap="xs">
                <Tooltip label="Voice call">
                  <ActionIcon variant="light" color="green">
                    <IconPhone size={16} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Video call">
                  <ActionIcon variant="light" color="blue">
                    <IconVideo size={16} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Screen share">
                  <ActionIcon variant="light" color="orange">
                    <IconScreenShare size={16} />
                  </ActionIcon>
                </Tooltip>
                <Menu shadow="md" width={200}>
                  <Menu.Target>
                    <ActionIcon variant="light">
                      <IconDots size={16} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item leftSection={<IconUsers size={14} />}>
                      View Members
                    </Menu.Item>
                    <Menu.Item leftSection={<IconPin size={14} />}>
                      Pinned Messages
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item leftSection={<IconSettings size={14} />}>
                      Channel Settings
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            </Group>
          )}

          {/* Messages */}
          <ScrollArea flex={1} p="md">
            <Stack gap="md">
              {channelMessages.map((message) => {
                const user = getUserById(message.userId);
                const replyToMessage = message.replyTo 
                  ? messages.find(m => m.id === message.replyTo)
                  : null;
                const replyToUser = replyToMessage 
                  ? getUserById(replyToMessage.userId)
                  : null;

                return (
                  <Group key={message.id} align="flex-start" gap="sm">
                    <Avatar size="sm" color="blue">
                      {user?.firstName[0]}{user?.lastName[0]}
                    </Avatar>
                    <Box flex={1}>
                      <Group gap="xs" mb={4}>
                        <Text size="sm" fw={500}>
                          {user?.firstName} {user?.lastName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {formatTime(message.createdAt)}
                        </Text>
                        {message.isPinned && (
                          <IconPin size={12} color="var(--mantine-color-yellow-6)" />
                        )}
                      </Group>
                      
                      {replyToMessage && replyToUser && (
                        <Paper p="xs" bg="gray.0" mb="xs" style={{ borderLeft: '3px solid var(--mantine-color-blue-5)' }}>
                          <Text size="xs" c="dimmed">
                            Replying to {replyToUser.firstName}: {replyToMessage.content.substring(0, 50)}...
                          </Text>
                        </Paper>
                      )}
                      
                      <Text size="sm">{message.content}</Text>
                      
                      {message.attachments && message.attachments.length > 0 && (
                        <Group gap="xs" mt="xs">
                          {message.attachments.map((attachment) => (
                            <Paper key={attachment.id} p="xs" withBorder>
                              <Group gap="xs">
                                <IconPaperclip size={14} />
                                <Text size="xs">{attachment.name}</Text>
                              </Group>
                            </Paper>
                          ))}
                        </Group>
                      )}
                    </Box>
                    
                    <Menu shadow="md" width={150}>
                      <Menu.Target>
                        <ActionIcon variant="subtle" size="sm" style={{ opacity: 0.5 }}>
                          <IconDots size={12} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item leftSection={<IconAt size={14} />}>
                          Reply
                        </Menu.Item>
                        <Menu.Item leftSection={<IconStar size={14} />}>
                          Star
                        </Menu.Item>
                        <Menu.Item leftSection={<IconPin size={14} />}>
                          Pin
                        </Menu.Item>
                        {message.userId === currentUser.id && (
                          <>
                            <Menu.Divider />
                            <Menu.Item leftSection={<IconEdit size={14} />}>
                              Edit
                            </Menu.Item>
                            <Menu.Item leftSection={<IconTrash size={14} />} color="red">
                              Delete
                            </Menu.Item>
                          </>
                        )}
                      </Menu.Dropdown>
                    </Menu>
                  </Group>
                );
              })}
              <div ref={messagesEndRef} />
            </Stack>
          </ScrollArea>

          {/* Message Input */}
          <Box p="md" style={{ borderTop: '1px solid var(--mantine-color-gray-3)' }}>
            <Group align="flex-end">
              <TextInput
                placeholder={`Message #${activeChannel?.name}`}
                value={messageInput}
                onChange={(e) => setMessageInput(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                style={{ flex: 1 }}
                rightSection={
                  <Group gap="xs">
                    <Tooltip label="Attach file">
                      <ActionIcon variant="subtle" size="sm">
                        <IconPaperclip size={14} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Voice message">
                      <ActionIcon variant="subtle" size="sm">
                        <IconMicrophone size={14} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                }
              />
              <ActionIcon
                variant="filled"
                onClick={sendMessage}
                disabled={!messageInput.trim()}
              >
                <IconSend size={16} />
              </ActionIcon>
            </Group>
          </Box>
        </Stack>
      </Group>

      {/* New Channel Modal */}
      <Modal
        opened={showNewChannelModal}
        onClose={() => setShowNewChannelModal(false)}
        title="Create New Channel"
        size="md"
      >
        <Stack gap="md">
          <TextInput
            label="Channel Name"
            placeholder="e.g., project-alpha"
            value={newChannelName}
            onChange={(e) => setNewChannelName(e.currentTarget.value)}
            required
          />
          
          <Textarea
            label="Description"
            placeholder="What's this channel about?"
            value={newChannelDescription}
            onChange={(e) => setNewChannelDescription(e.currentTarget.value)}
            minRows={2}
          />
          
          <Select
            label="Channel Type"
            data={[
              { value: 'public', label: 'Public - Anyone can join' },
              { value: 'private', label: 'Private - Invite only' },
            ]}
            value={newChannelType}
            onChange={(value) => setNewChannelType(value as 'public' | 'private')}
          />
          
          {newChannelType === 'private' && (
            <Select
              label="Members"
              placeholder="Select members"
              data={users.map(user => ({
                value: user.id,
                label: `${user.firstName} ${user.lastName}`,
              }))}
              value={selectedMembers}
              onChange={setSelectedMembers}
              multiple
              searchable
            />
          )}
          
          <Group justify="flex-end" mt="md">
            <Button
              variant="light"
              onClick={() => setShowNewChannelModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={createChannel}
              disabled={!newChannelName.trim()}
            >
              Create Channel
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Card>
  );
}
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Container,
  Card,
  Text,
  Title,
  TextInput,
  Textarea,
  Button,
  Stack,
  Group,
  Avatar,
  Paper,
  Badge,
  ActionIcon,
  FileInput,
  Divider,
  ScrollArea,
  Menu,
  Modal,
  Select,
} from '@mantine/core';
import {
  IconSend,
  IconPaperclip,
  IconSearch,
  IconDots,
  IconTrash,
  IconStar,
  IconStarFilled,
  IconArrowBackUp,
  IconArrowForwardUp,
  IconDownload,
} from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { useDisclosure } from '@mantine/hooks';

interface Message {
  id: string;
  from: {
    id: string;
    name: string;
    role: 'client' | 'bookkeeper' | 'manager';
    avatar?: string;
  };
  to: {
    id: string;
    name: string;
    role: 'client' | 'bookkeeper' | 'manager';
  };
  subject: string;
  content: string;
  timestamp: Date;
  attachments: Attachment[];
  isRead: boolean;
  isStarred: boolean;
  threadId: string;
  replyTo?: string;
}

interface Attachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
}

interface MessageThread {
  id: string;
  subject: string;
  participants: Array<{
    id: string;
    name: string;
    role: 'client' | 'bookkeeper' | 'manager';
  }>;
  lastMessage: Date;
  messageCount: number;
  isRead: boolean;
}

export function ClientMessaging() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [composeOpened, { open: openCompose, close: closeCompose }] = useDisclosure(false);
  const [recipient, setRecipient] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mock data - in real implementation, this would come from API
    const mockThreads: MessageThread[] = [
      {
        id: '1',
        subject: 'December Reconciliation Questions',
        participants: [
          { id: 'client1', name: 'You', role: 'client' },
          { id: 'bookkeeper1', name: 'Sarah Johnson', role: 'bookkeeper' },
        ],
        lastMessage: new Date('2025-01-08T14:30:00'),
        messageCount: 5,
        isRead: false,
      },
      {
        id: '2',
        subject: 'Tax Document Submission',
        participants: [
          { id: 'client1', name: 'You', role: 'client' },
          { id: 'manager1', name: 'Mike Chen', role: 'manager' },
        ],
        lastMessage: new Date('2025-01-07T09:15:00'),
        messageCount: 3,
        isRead: true,
      },
      {
        id: '3',
        subject: 'Quarterly Review Meeting',
        participants: [
          { id: 'client1', name: 'You', role: 'client' },
          { id: 'bookkeeper1', name: 'Sarah Johnson', role: 'bookkeeper' },
          { id: 'manager1', name: 'Mike Chen', role: 'manager' },
        ],
        lastMessage: new Date('2025-01-06T16:45:00'),
        messageCount: 8,
        isRead: true,
      },
    ];

    setThreads(mockThreads);
  }, []);

  useEffect(() => {
    if (selectedThread) {
      // Mock messages for selected thread
      const mockMessages: Message[] = [
        {
          id: '1',
          from: {
            id: 'bookkeeper1',
            name: 'Sarah Johnson',
            role: 'bookkeeper',
          },
          to: {
            id: 'client1',
            name: 'You',
            role: 'client',
          },
          subject: 'December Reconciliation Questions',
          content: 'Hi! I&apos;ve started working on your December reconciliation and have a few questions about some transactions. Could you help clarify the purpose of the $2,500 payment to ABC Consulting on December 15th?',
          timestamp: new Date('2025-01-08T10:00:00'),
          attachments: [],
          isRead: true,
          isStarred: false,
          threadId: selectedThread,
        },
        {
          id: '2',
          from: {
            id: 'client1',
            name: 'You',
            role: 'client',
          },
          to: {
            id: 'bookkeeper1',
            name: 'Sarah Johnson',
            role: 'bookkeeper',
          },
          subject: 'Re: December Reconciliation Questions',
          content: 'Hi Sarah! That payment was for a marketing consultation project. I have the invoice if you need it. Should I upload it to the document portal?',
          timestamp: new Date('2025-01-08T11:30:00'),
          attachments: [],
          isRead: true,
          isStarred: false,
          threadId: selectedThread,
          replyTo: '1',
        },
        {
          id: '3',
          from: {
            id: 'bookkeeper1',
            name: 'Sarah Johnson',
            role: 'bookkeeper',
          },
          to: {
            id: 'client1',
            name: 'You',
            role: 'client',
          },
          subject: 'Re: December Reconciliation Questions',
          content: 'Perfect! Yes, please upload the invoice. That will help me categorize it correctly. Also, I noticed a few other items that need clarification. I&apos;ll send you a detailed list shortly.',
          timestamp: new Date('2025-01-08T14:30:00'),
          attachments: [
            {
              id: 'att1',
              name: 'Reconciliation_Questions.pdf',
              size: '245 KB',
              type: 'application/pdf',
              url: '#',
            },
          ],
          isRead: false,
          isStarred: true,
          threadId: selectedThread,
          replyTo: '2',
        },
      ];

      setMessages(mockMessages);
    }
  }, [selectedThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedThread) return;

    const message: Message = {
      id: Date.now().toString(),
      from: {
        id: 'client1',
        name: 'You',
        role: 'client',
      },
      to: {
        id: 'bookkeeper1',
        name: 'Sarah Johnson',
        role: 'bookkeeper',
      },
      subject: `Re: ${threads.find(t => t.id === selectedThread)?.subject}`,
      content: newMessage,
      timestamp: new Date(),
      attachments: attachments.map((file, index) => ({
        id: `att_${Date.now()}_${index}`,
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type,
        url: '#',
      })),
      isRead: true,
      isStarred: false,
      threadId: selectedThread,
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    setAttachments([]);
  };

  const handleComposeMessage = () => {
    if (!newMessage.trim() || !newSubject.trim() || !recipient) return;

    // Create new thread and message
    const threadId = Date.now().toString();
    const newThread: MessageThread = {
      id: threadId,
      subject: newSubject,
      participants: [
        { id: 'client1', name: 'You', role: 'client' },
        { id: recipient, name: recipient === 'bookkeeper1' ? 'Sarah Johnson' : 'Mike Chen', role: recipient === 'bookkeeper1' ? 'bookkeeper' : 'manager' },
      ],
      lastMessage: new Date(),
      messageCount: 1,
      isRead: true,
    };

    const message: Message = {
      id: Date.now().toString(),
      from: {
        id: 'client1',
        name: 'You',
        role: 'client',
      },
      to: {
        id: recipient,
        name: recipient === 'bookkeeper1' ? 'Sarah Johnson' : 'Mike Chen',
        role: recipient === 'bookkeeper1' ? 'bookkeeper' : 'manager',
      },
      subject: newSubject,
      content: newMessage,
      timestamp: new Date(),
      attachments: attachments.map((file, index) => ({
        id: `att_${Date.now()}_${index}`,
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type,
        url: '#',
      })),
      isRead: true,
      isStarred: false,
      threadId: threadId,
    };

    setThreads(prev => [newThread, ...prev]);
    setSelectedThread(threadId);
    setMessages([message]);
    setNewMessage('');
    setNewSubject('');
    setRecipient('');
    setAttachments([]);
    closeCompose();
  };

  const filteredThreads = threads.filter(thread =>
    thread.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    thread.participants.some(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'bookkeeper':
        return 'blue';
      case 'manager':
        return 'green';
      case 'client':
        return 'gray';
      default:
        return 'gray';
    }
  };

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={1}>Messages</Title>
        <Button leftSection={<IconSend size={16} />} onClick={openCompose}>
          New Message
        </Button>
      </Group>

      <Card withBorder style={{ height: '70vh' }}>
        <Group style={{ height: '100%' }} gap={0}>
          {/* Thread List */}
          <Stack style={{ width: '350px', borderRight: '1px solid var(--mantine-color-gray-3)' }} gap={0}>
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
              <TextInput
                placeholder="Search messages..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <ScrollArea style={{ flex: 1 }}>
              <Stack gap={0}>
                {filteredThreads.map((thread) => (
                  <Paper
                    key={thread.id}
                    p="md"
                    style={{
                      cursor: 'pointer',
                      backgroundColor: selectedThread === thread.id ? 'var(--mantine-color-blue-0)' : undefined,
                      borderBottom: '1px solid var(--mantine-color-gray-2)',
                    }}
                    onClick={() => setSelectedThread(thread.id)}
                  >
                    <Group justify="space-between" mb="xs">
                      <Text fw={thread.isRead ? 400 : 700} size="sm" lineClamp={1}>
                        {thread.subject}
                      </Text>
                      {!thread.isRead && (
                        <Badge color="blue" size="xs">
                          New
                        </Badge>
                      )}
                    </Group>
                    <Text size="xs" c="dimmed" mb="xs">
                      {thread.participants.filter(p => p.role !== 'client').map(p => p.name).join(', ')}
                    </Text>
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">
                        {thread.messageCount} message{thread.messageCount !== 1 ? 's' : ''}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {thread.lastMessage.toLocaleDateString()}
                      </Text>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </ScrollArea>
          </Stack>

          {/* Message View */}
          <Stack style={{ flex: 1 }} gap={0}>
            {selectedThread ? (
              <>
                {/* Message Header */}
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
                  <Group justify="space-between">
                    <div>
                      <Text fw={600} size="lg">
                        {threads.find(t => t.id === selectedThread)?.subject}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {threads.find(t => t.id === selectedThread)?.participants.length} participants
                      </Text>
                    </div>
                    <Group>
                      <ActionIcon variant="light">
                        <IconStar size={16} />
                      </ActionIcon>
                      <Menu>
                        <Menu.Target>
                          <ActionIcon variant="light">
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item leftSection={<IconArrowBackUp size={14} />}>
                            Reply
                          </Menu.Item>
                          <Menu.Item leftSection={<IconArrowForwardUp size={14} />}>
                            Forward
                          </Menu.Item>
                          <Menu.Divider />
                          <Menu.Item leftSection={<IconTrash size={14} />} color="red">
                            Delete Thread
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Group>
                  </Group>
                </div>

                {/* Messages */}
                <ScrollArea style={{ flex: 1, padding: '1rem' }}>
                  <Stack gap="md">
                    {messages.map((message) => (
                      <Paper key={message.id} withBorder p="md">
                        <Group justify="space-between" mb="xs">
                          <Group>
                            <Avatar size="sm" color={getRoleColor(message.from.role)}>
                              {message.from.name.split(' ').map(n => n[0]).join('')}
                            </Avatar>
                            <div>
                              <Text fw={500} size="sm">
                                {message.from.name}
                              </Text>
                              <Text size="xs" c="dimmed">
                                {message.timestamp.toLocaleString()}
                              </Text>
                            </div>
                          </Group>
                          <Group>
                            {message.isStarred && (
                              <IconStarFilled size={16} color="var(--mantine-color-yellow-6)" />
                            )}
                            <Badge color={getRoleColor(message.from.role)} size="xs">
                              {message.from.role}
                            </Badge>
                          </Group>
                        </Group>

                        <Text size="sm" mb="md">
                          {message.content}
                        </Text>

                        {message.attachments.length > 0 && (
                          <Stack gap="xs">
                            <Text size="xs" fw={500} c="dimmed">
                              Attachments:
                            </Text>
                            {message.attachments.map((attachment) => (
                              <Paper key={attachment.id} withBorder p="xs">
                                <Group justify="space-between">
                                  <Group gap="xs">
                                    <IconPaperclip size={14} />
                                    <Text size="xs">{attachment.name}</Text>
                                    <Text size="xs" c="dimmed">({attachment.size})</Text>
                                  </Group>
                                  <ActionIcon size="sm" variant="light">
                                    <IconDownload size={12} />
                                  </ActionIcon>
                                </Group>
                              </Paper>
                            ))}
                          </Stack>
                        )}
                      </Paper>
                    ))}
                    <div ref={messagesEndRef} />
                  </Stack>
                </ScrollArea>

                {/* Reply Box */}
                <div style={{ padding: '1rem', borderTop: '1px solid var(--mantine-color-gray-3)' }}>
                  <Stack gap="md">
                    {attachments.length > 0 && (
                      <Stack gap="xs">
                        <Text size="xs" fw={500}>Attachments:</Text>
                        {attachments.map((file, index) => (
                          <Group key={index} justify="space-between">
                            <Text size="xs">{file.name}</Text>
                            <ActionIcon
                              size="sm"
                              color="red"
                              onClick={() => setAttachments(prev => prev.filter((_, i) => i !== index))}
                            >
                              <IconTrash size={12} />
                            </ActionIcon>
                          </Group>
                        ))}
                      </Stack>
                    )}

                    <Textarea
                      placeholder="Type your reply..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      minRows={3}
                      maxRows={6}
                    />

                    <Group justify="space-between">
                      <FileInput
                        placeholder="Attach files"
                        leftSection={<IconPaperclip size={16} />}
                        multiple
                        value={attachments}
                        onChange={setAttachments}
                        style={{ flex: 1 }}
                      />
                      <Button
                        leftSection={<IconSend size={16} />}
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                      >
                        Send
                      </Button>
                    </Group>
                  </Stack>
                </div>
              </>
            ) : (
              <Stack align="center" justify="center" style={{ flex: 1 }}>
                <Text c="dimmed">Select a conversation to start messaging</Text>
              </Stack>
            )}
          </Stack>
        </Group>
      </Card>

      {/* Compose Modal */}
      <Modal opened={composeOpened} onClose={closeCompose} title="New Message" size="lg">
        <Stack gap="md">
          <Select
            label="To"
            placeholder="Select recipient"
            data={[
              { value: 'bookkeeper1', label: 'Sarah Johnson (Bookkeeper)' },
              { value: 'manager1', label: 'Mike Chen (Account Manager)' },
            ]}
            value={recipient}
            onChange={(value) => setRecipient(value || '')}
            required
          />

          <TextInput
            label="Subject"
            placeholder="Enter subject"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            required
          />

          <Textarea
            label="Message"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            minRows={4}
            required
          />

          <FileInput
            label="Attachments"
            placeholder="Attach files"
            leftSection={<IconPaperclip size={16} />}
            multiple
            value={attachments}
            onChange={setAttachments}
          />

          <Group justify="flex-end">
            <Button variant="light" onClick={closeCompose}>
              Cancel
            </Button>
            <Button
              leftSection={<IconSend size={16} />}
              onClick={handleComposeMessage}
              disabled={!newMessage.trim() || !newSubject.trim() || !recipient}
            >
              Send Message
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
}
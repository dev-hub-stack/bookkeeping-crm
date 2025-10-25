'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  Avatar,
  Paper,
  Badge,
  ActionIcon,
  Divider,
  ScrollArea,
  Button,
  Textarea,
  Select,
  FileInput,
  Tooltip,
  Box,
  Timeline,
  ThemeIcon,
} from '@mantine/core';
import {
  IconMail,
  IconPhone,
  IconMessage,
  IconUsers,
  IconCornerUpLeft,
  IconPaperclip,
  IconSend,
  IconClock,
  IconCheck,
  IconArrowRight,
} from '@tabler/icons-react';
import { Communication, Client, Company, Task, User } from '@/lib/sample-data/types';

interface CommunicationThreadProps {
  communications: Communication[];
  client?: Client;
  company?: Company;
  task?: Task;
  users: User[];
  onReply?: (message: string, type: Communication['type'], attachments?: File[]) => void;
  className?: string;
}

interface ThreadedCommunication extends Communication {
  user?: User;
}

export function CommunicationThread({
  communications,
  client,
  company,
  task,
  users,
  onReply,
  className,
}: CommunicationThreadProps) {
  const [replyMessage, setReplyMessage] = useState('');
  const [replyType, setReplyType] = useState<Communication['type']>('email');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [showReplyForm, setShowReplyForm] = useState(false);

  // Sort communications by date and enhance with user data
  const threadedCommunications = useMemo(() => {
    return communications
      .map((comm): ThreadedCommunication => ({
        ...comm,
        user: users.find(u => u.id === comm.userId),
      }))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [communications, users]);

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

  const handleReply = () => {
    if (replyMessage.trim() && onReply) {
      onReply(replyMessage, replyType, attachments);
      setReplyMessage('');
      setAttachments([]);
      setShowReplyForm(false);
    }
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Card withBorder className={className}>
      <Stack gap="md">
        {/* Thread Header */}
        <Group justify="space-between">
          <div>
            <Text fw={600} size="lg">Communication Thread</Text>
            <Group gap="xs" mt={4}>
              {client && <Text size="sm" c="dimmed">{client.name}</Text>}
              {company && (
                <>
                  <Text size="sm" c="dimmed">•</Text>
                  <Text size="sm" c="dimmed">{company.name}</Text>
                </>
              )}
              {task && (
                <>
                  <Text size="sm" c="dimmed">•</Text>
                  <Text size="sm" c="dimmed">{task.title}</Text>
                </>
              )}
            </Group>
          </div>
          <Button
            variant="light"
            leftSection={<IconCornerUpLeft size={16} />}
            onClick={() => setShowReplyForm(!showReplyForm)}
          >
            Reply
          </Button>
        </Group>

        <Divider />

        {/* Thread Timeline */}
        <ScrollArea h={400}>
          <Timeline active={threadedCommunications.length} bulletSize={24} lineWidth={2}>
            {threadedCommunications.map((comm, index) => (
              <Timeline.Item
                key={comm.id}
                bullet={
                  <ThemeIcon
                    size={24}
                    variant="filled"
                    color={getTypeColor(comm.type)}
                  >
                    {getTypeIcon(comm.type)}
                  </ThemeIcon>
                }
                title={
                  <Group justify="space-between" mb="xs">
                    <Group gap="xs">
                      <Text size="sm" fw={500}>
                        {comm.user?.firstName} {comm.user?.lastName}
                      </Text>
                      <Badge
                        size="xs"
                        color={comm.direction === 'inbound' ? 'green' : 'blue'}
                        variant="light"
                      >
                        {comm.direction === 'inbound' ? 'Received' : 'Sent'}
                      </Badge>
                      <Badge size="xs" color={getTypeColor(comm.type)} variant="light">
                        {comm.type.toUpperCase()}
                      </Badge>
                    </Group>
                    <Text size="xs" c="dimmed">
                      {formatDateTime(comm.createdAt)}
                    </Text>
                  </Group>
                }
              >
                <Paper p="md" bg="gray.0" mb="md">
                  {comm.subject && (
                    <Text fw={500} mb="xs">
                      {comm.subject}
                    </Text>
                  )}
                  <Text size="sm">{comm.body}</Text>
                  
                  {/* Show call duration for phone calls */}
                  {comm.type === 'call' && (
                    <Group mt="xs" gap="xs">
                      <IconClock size={14} />
                      <Text size="xs" c="dimmed">
                        Duration: {Math.floor(Math.random() * 30 + 5)} minutes
                      </Text>
                    </Group>
                  )}
                  
                  {/* Show delivery status for SMS */}
                  {comm.type === 'sms' && (
                    <Group mt="xs" gap="xs">
                      <IconCheck size={14} color="var(--mantine-color-green-6)" />
                      <Text size="xs" c="dimmed">
                        Delivered
                      </Text>
                    </Group>
                  )}
                </Paper>
              </Timeline.Item>
            ))}
          </Timeline>
        </ScrollArea>

        {/* Reply Form */}
        {showReplyForm && (
          <>
            <Divider />
            <Stack gap="md">
              <Group>
                <Select
                  label="Reply via"
                  data={[
                    { value: 'email', label: 'Email' },
                    { value: 'sms', label: 'SMS' },
                    { value: 'chat', label: 'Internal Chat' },
                    { value: 'portal', label: 'Client Portal' },
                  ]}
                  value={replyType}
                  onChange={(value) => setReplyType(value as Communication['type'])}
                  w={150}
                />
                {replyType === 'email' && (
                  <FileInput
                    label="Attachments"
                    placeholder="Select files"
                    multiple
                    value={attachments}
                    onChange={setAttachments}
                    leftSection={<IconPaperclip size={16} />}
                    flex={1}
                  />
                )}
              </Group>

              <Textarea
                label="Message"
                placeholder="Type your reply..."
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.currentTarget.value)}
                minRows={3}
                maxRows={6}
                autosize
              />

              <Group justify="flex-end">
                <Button
                  variant="light"
                  onClick={() => setShowReplyForm(false)}
                >
                  Cancel
                </Button>
                <Button
                  leftSection={<IconSend size={16} />}
                  onClick={handleReply}
                  disabled={!replyMessage.trim()}
                >
                  Send Reply
                </Button>
              </Group>
            </Stack>
          </>
        )}

        {/* Quick Actions */}
        {!showReplyForm && (
          <>
            <Divider />
            <Group justify="space-between">
              <Group gap="xs">
                <Text size="sm" c="dimmed">
                  {threadedCommunications.length} message{threadedCommunications.length !== 1 ? 's' : ''}
                </Text>
                {task && (
                  <Tooltip label="View related task">
                    <ActionIcon variant="light" size="sm">
                      <IconArrowRight size={14} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
              <Group gap="xs">
                <Tooltip label="Mark as important">
                  <ActionIcon variant="light" color="yellow" size="sm">
                    <IconCheck size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Add to task">
                  <ActionIcon variant="light" color="blue" size="sm">
                    <IconPaperclip size={14} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Group>
          </>
        )}
      </Stack>
    </Card>
  );
}
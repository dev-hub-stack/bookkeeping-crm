'use client';

import { useState, useMemo } from 'react';
import {
  Stack,
  Text,
  Textarea,
  Button,
  Group,
  Avatar,
  Paper,
  ActionIcon,
  Menu,
  Badge,
  FileInput,
  Card,
  ScrollArea,
  Divider
} from '@mantine/core';
import { 
  IconSend, 
  IconDots, 
  IconEdit, 
  IconTrash, 
  IconPaperclip,
  IconFile,
  IconDownload,
  IconAt
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { User } from '@/lib/sample-data/types';
import dayjs from 'dayjs';

interface TaskComment {
  id: string;
  content: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  mentions: string[];
  attachments: TaskCommentAttachment[];
  isEdited: boolean;
}

interface TaskCommentAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

interface TaskCommentsProps {
  taskId: string;
  comments: TaskComment[];
  users: User[];
  currentUserId: string;
  onAddComment: (taskId: string, content: string, mentions: string[], attachments: File[]) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
}

// Mock comments data - moved outside component to prevent re-creation
const mockComments: TaskComment[] = [
  {
    id: '1',
    content: 'Started working on this task. @john.doe please review the bank statements when you have a chance.',
    authorId: 'user-1',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    mentions: ['user-2'],
    attachments: [],
    isEdited: false
  },
  {
    id: '2',
    content: 'Found some discrepancies in the reconciliation. Attached the updated spreadsheet for review.',
    authorId: 'user-2',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    mentions: [],
    attachments: [
      {
        id: 'att-1',
        name: 'bank_reconciliation_updated.xlsx',
        size: 45678,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        url: '/mock/files/bank_reconciliation_updated.xlsx'
      }
    ],
    isEdited: false
  },
  {
    id: '3',
    content: 'Thanks for catching that! I\'ve updated the entries and the reconciliation looks good now.',
    authorId: 'user-1',
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    updatedAt: new Date(Date.now() - 25 * 60 * 1000), // Edited 25 minutes ago
    mentions: [],
    attachments: [],
    isEdited: true
  }
];

export function TaskComments({ 
  taskId, 
  comments, 
  users, 
  currentUserId, 
  onAddComment, 
  onEditComment, 
  onDeleteComment 
}: TaskCommentsProps) {
  const [newComment, setNewComment] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  // Use mock comments if none provided, memoized to prevent re-renders
  const displayComments = useMemo(() => {
    return comments && comments.length > 0 ? comments : mockComments;
  }, [comments]);

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;

    // Extract mentions from comment (simple @username detection)
    const mentionRegex = /@(\w+(?:\.\w+)?)/g;
    const mentions: string[] = [];
    let match;
    while ((match = mentionRegex.exec(newComment)) !== null) {
      const username = match[1];
      const user = users.find(u => 
        `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase()}` === username.toLowerCase()
      );
      if (user) {
        mentions.push(user.id);
      }
    }

    onAddComment(taskId, newComment, mentions, attachments);
    setNewComment('');
    setAttachments([]);
    
    notifications.show({
      title: 'Comment Added',
      message: 'Your comment has been posted',
      color: 'green'
    });
  };

  const handleEditComment = (commentId: string) => {
    const comment = displayComments.find(c => c.id === commentId);
    if (comment) {
      setEditingComment(commentId);
      setEditContent(comment.content);
    }
  };

  const handleSaveEdit = () => {
    if (editingComment && editContent.trim()) {
      onEditComment(editingComment, editContent);
      setEditingComment(null);
      setEditContent('');
      
      notifications.show({
        title: 'Comment Updated',
        message: 'Your comment has been updated',
        color: 'blue'
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const handleDeleteComment = (commentId: string) => {
    onDeleteComment(commentId);
    notifications.show({
      title: 'Comment Deleted',
      message: 'Comment has been deleted',
      color: 'red'
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderMentions = (content: string, mentions: string[]) => {
    if (mentions.length === 0) return content;

    let processedContent = content;
    mentions.forEach(userId => {
      const user = users.find(u => u.id === userId);
      if (user) {
        const username = `${user.firstName.toLowerCase()}.${user.lastName.toLowerCase()}`;
        const regex = new RegExp(`@${username}`, 'gi');
        processedContent = processedContent.replace(
          regex, 
          `<span style="color: var(--mantine-color-blue-6); font-weight: 500;">@${username}</span>`
        );
      }
    });

    return <span dangerouslySetInnerHTML={{ __html: processedContent }} />;
  };

  return (
    <Stack>
      <Text fw={600} size="lg">Comments ({displayComments.length})</Text>

      {/* Comments List */}
      <ScrollArea h={400}>
        <Stack gap="md">
          {displayComments.map((comment) => {
            const author = users.find(u => u.id === comment.authorId);
            const isCurrentUser = comment.authorId === currentUserId;
            const isEditing = editingComment === comment.id;

            return (
              <Paper key={comment.id} p="md" withBorder>
                <Group justify="space-between" mb="xs">
                  <Group gap="xs">
                    <Avatar size="sm" radius="xl">
                      {author ? `${author.firstName[0]}${author.lastName[0]}` : '?'}
                    </Avatar>
                    <div>
                      <Text size="sm" fw={500}>
                        {author ? `${author.firstName} ${author.lastName}` : 'Unknown User'}
                      </Text>
                      <Group gap="xs">
                        <Text size="xs" c="dimmed">
                          {dayjs(comment.createdAt).format('MMM D, YYYY [at] h:mm A')}
                        </Text>
                        {comment.isEdited && (
                          <Badge size="xs" variant="light" color="gray">
                            Edited
                          </Badge>
                        )}
                      </Group>
                    </div>
                  </Group>

                  {isCurrentUser && (
                    <Menu>
                      <Menu.Target>
                        <ActionIcon variant="subtle" color="gray">
                          <IconDots size={16} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          leftSection={<IconEdit size={14} />}
                          onClick={() => handleEditComment(comment.id)}
                        >
                          Edit
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconTrash size={14} />}
                          color="red"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          Delete
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  )}
                </Group>

                {isEditing ? (
                  <Stack gap="xs">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.currentTarget.value)}
                      minRows={2}
                      autosize
                    />
                    <Group gap="xs">
                      <Button size="xs" onClick={handleSaveEdit}>
                        Save
                      </Button>
                      <Button size="xs" variant="light" onClick={handleCancelEdit}>
                        Cancel
                      </Button>
                    </Group>
                  </Stack>
                ) : (
                  <>
                    <Text size="sm" mb={comment.attachments.length > 0 ? "xs" : 0}>
                      {renderMentions(comment.content, comment.mentions)}
                    </Text>

                    {/* Attachments */}
                    {comment.attachments.length > 0 && (
                      <Stack gap="xs">
                        {comment.attachments.map((attachment) => (
                          <Card key={attachment.id} p="xs" withBorder>
                            <Group justify="space-between">
                              <Group gap="xs">
                                <IconFile size={16} />
                                <div>
                                  <Text size="sm" fw={500}>
                                    {attachment.name}
                                  </Text>
                                  <Text size="xs" c="dimmed">
                                    {formatFileSize(attachment.size)}
                                  </Text>
                                </div>
                              </Group>
                              <ActionIcon variant="light" size="sm">
                                <IconDownload size={14} />
                              </ActionIcon>
                            </Group>
                          </Card>
                        ))}
                      </Stack>
                    )}
                  </>
                )}
              </Paper>
            );
          })}

          {displayComments.length === 0 && (
            <Paper p="xl" withBorder>
              <Text ta="center" c="dimmed">
                No comments yet. Be the first to comment!
              </Text>
            </Paper>
          )}
        </Stack>
      </ScrollArea>

      <Divider />

      {/* Add Comment Form */}
      <Stack>
        <Text size="sm" fw={500}>Add Comment</Text>
        
        <Textarea
          placeholder="Write a comment... Use @username to mention someone"
          value={newComment}
          onChange={(e) => setNewComment(e.currentTarget.value)}
          minRows={3}
          autosize
        />

        <FileInput
          placeholder="Attach files"
          multiple
          value={attachments}
          onChange={setAttachments}
          leftSection={<IconPaperclip size={16} />}
        />

        {attachments.length > 0 && (
          <Stack gap="xs">
            <Text size="sm" fw={500}>Attachments:</Text>
            {attachments.map((file, index) => (
              <Group key={index} gap="xs">
                <IconFile size={16} />
                <Text size="sm">{file.name}</Text>
                <Text size="xs" c="dimmed">({formatFileSize(file.size)})</Text>
              </Group>
            ))}
          </Stack>
        )}

        <Group justify="space-between">
          <Text size="xs" c="dimmed">
            <IconAt size={12} style={{ marginRight: 4 }} />
            Use @firstname.lastname to mention team members
          </Text>
          
          <Button
            leftSection={<IconSend size={16} />}
            onClick={handleSubmitComment}
            disabled={!newComment.trim()}
          >
            Post Comment
          </Button>
        </Group>
      </Stack>
    </Stack>
  );
}
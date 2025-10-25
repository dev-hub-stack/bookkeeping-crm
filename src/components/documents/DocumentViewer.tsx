'use client';

import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Badge,
  Button,
  ActionIcon,
  Card,
  Divider,
  Box,
  Textarea,
  Select,
  Alert,
  Center,
  Loader,
} from '@mantine/core';
import {
  IconDownload,
  IconEdit,
  IconCheck,
  IconX,
  IconFileText,
  IconFile,
  IconFileSpreadsheet,
  IconPhoto,
  IconExternalLink,
  IconAlertCircle,
} from '@tabler/icons-react';
import { Document, User } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface DocumentViewerProps {
  document: Document | null;
  opened: boolean;
  onClose: () => void;
  onEdit?: (document: Document) => void;
  onStatusUpdate?: (document: Document, status: Document['status']) => void;
}

const categoryLabels = {
  tax_documents: 'Tax Documents',
  financial_statements: 'Financial Statements',
  bank_statements: 'Bank Statements',
  receipts: 'Receipts',
  contracts: 'Contracts',
  other: 'Other',
};

const statusColors = {
  pending: 'yellow',
  approved: 'green',
  rejected: 'red',
  archived: 'gray',
};

export function DocumentViewer({ 
  document, 
  opened, 
  onClose, 
  onEdit, 
  onStatusUpdate 
}: DocumentViewerProps) {
  const [loading, setLoading] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [newStatus, setNewStatus] = useState<Document['status'] | ''>('');
  const [error, setError] = useState<string | null>(null);
  const [uploader, setUploader] = useState<User | null>(null);
  const [approver, setApprover] = useState<User | null>(null);

  useEffect(() => {
    if (document && opened) {
      loadUserData();
    }
  }, [document, opened]);

  const loadUserData = async () => {
    if (!document) return;
    
    try {
      const [uploaderData, approverData] = await Promise.all([
        MockAPI.getUserById(document.uploadedBy),
        document.approvedBy ? MockAPI.getUserById(document.approvedBy) : Promise.resolve(null),
      ]);
      
      setUploader(uploaderData);
      setApprover(approverData);
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const handleStatusUpdate = async () => {
    if (!document || !newStatus) return;

    try {
      setLoading(true);
      setError(null);
      
      await MockAPI.updateDocumentStatus(
        document.id, 
        newStatus, 
        'current-user-id', 
        approvalNotes || undefined
      );
      
      onStatusUpdate?.(document, newStatus);
      setApprovalNotes('');
      setNewStatus('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const getFileIcon = (mimeType: string, size = 24) => {
    if (mimeType.includes('pdf')) return <IconFileText size={size} color="red" />;
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return <IconFileSpreadsheet size={size} color="green" />;
    if (mimeType.includes('image')) return <IconPhoto size={size} color="blue" />;
    return <IconFile size={size} />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const canPreview = (mimeType: string) => {
    return mimeType.includes('pdf') || mimeType.includes('image');
  };

  if (!document) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Document Details"
      size="lg"
    >
      <Stack gap="md">
        {error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            {error}
          </Alert>
        )}

        {/* Document Header */}
        <Card withBorder p="md">
          <Group justify="space-between" mb="md">
            <Group gap="sm">
              {getFileIcon(document.mimeType, 32)}
              <Box>
                <Text size="lg" fw={600}>{document.originalName}</Text>
                <Text size="sm" c="dimmed">
                  {formatFileSize(document.size)} • {document.mimeType}
                </Text>
              </Box>
            </Group>
            
            <Group gap="sm">
              <Button
                variant="light"
                leftSection={<IconDownload size={16} />}
                onClick={() => window.open(document.url, '_blank')}
              >
                Download
              </Button>
              
              {onEdit && (
                <Button
                  variant="light"
                  leftSection={<IconEdit size={16} />}
                  onClick={() => onEdit(document)}
                >
                  Edit
                </Button>
              )}
            </Group>
          </Group>

          <Group gap="md">
            <Badge variant="light">
              {categoryLabels[document.category]}
            </Badge>
            
            <Badge
              color={statusColors[document.status]}
              variant="light"
              tt="capitalize"
            >
              {document.status}
            </Badge>
          </Group>

          {document.tags.length > 0 && (
            <Group gap="xs" mt="sm">
              <Text size="sm" c="dimmed">Tags:</Text>
              {document.tags.map(tag => (
                <Badge key={tag} size="sm" variant="outline">
                  {tag}
                </Badge>
              ))}
            </Group>
          )}
        </Card>

        {/* Document Preview */}
        {canPreview(document.mimeType) && (
          <Card withBorder p="md">
            <Group justify="space-between" mb="md">
              <Text fw={500}>Preview</Text>
              <Button
                variant="light"
                size="xs"
                leftSection={<IconExternalLink size={14} />}
                onClick={() => window.open(document.url, '_blank')}
              >
                Open in new tab
              </Button>
            </Group>
            
            <Box
              style={{
                border: '1px solid var(--mantine-color-gray-3)',
                borderRadius: 'var(--mantine-radius-sm)',
                minHeight: 300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--mantine-color-gray-0)',
              }}
            >
              {document.mimeType.includes('image') ? (
                <img
                  src={document.url}
                  alt={document.originalName}
                  style={{
                    maxWidth: '100%',
                    maxHeight: 400,
                    objectFit: 'contain',
                  }}
                />
              ) : (
                <iframe
                  src={document.url}
                  width="100%"
                  height="400"
                  style={{ border: 'none' }}
                  title={document.originalName}
                />
              )}
            </Box>
          </Card>
        )}

        {/* Document Information */}
        <Card withBorder p="md">
          <Text fw={500} mb="md">Document Information</Text>
          
          <Stack gap="sm">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">Uploaded by:</Text>
              <Text size="sm">
                {uploader ? `${uploader.firstName} ${uploader.lastName}` : 'Loading...'}
              </Text>
            </Group>
            
            <Group justify="space-between">
              <Text size="sm" c="dimmed">Upload date:</Text>
              <Text size="sm">
                {document.createdAt.toLocaleDateString()} at {document.createdAt.toLocaleTimeString()}
              </Text>
            </Group>
            
            {document.approvedBy && document.approvedAt && (
              <>
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Approved by:</Text>
                  <Text size="sm">
                    {approver ? `${approver.firstName} ${approver.lastName}` : 'Loading...'}
                  </Text>
                </Group>
                
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">Approval date:</Text>
                  <Text size="sm">
                    {document.approvedAt.toLocaleDateString()} at {document.approvedAt.toLocaleTimeString()}
                  </Text>
                </Group>
              </>
            )}
            
            {document.notes && (
              <>
                <Text size="sm" c="dimmed">Notes:</Text>
                <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                  {document.notes}
                </Text>
              </>
            )}
          </Stack>
        </Card>

        {/* Status Update Section */}
        {document.status === 'pending' && onStatusUpdate && (
          <Card withBorder p="md">
            <Text fw={500} mb="md">Review Document</Text>
            
            <Stack gap="md">
              <Select
                label="New Status"
                placeholder="Select status"
                data={[
                  { value: 'approved', label: 'Approve' },
                  { value: 'rejected', label: 'Reject' },
                  { value: 'archived', label: 'Archive' },
                ]}
                value={newStatus}
                onChange={(value) => setNewStatus(value as Document['status'] || '')}
              />
              
              <Textarea
                label="Notes (Optional)"
                placeholder="Add notes about your decision..."
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.currentTarget.value)}
                rows={3}
              />
              
              <Group justify="flex-end">
                <Button
                  onClick={handleStatusUpdate}
                  disabled={!newStatus}
                  loading={loading}
                  leftSection={newStatus === 'approved' ? <IconCheck size={16} /> : <IconX size={16} />}
                  color={newStatus === 'approved' ? 'green' : newStatus === 'rejected' ? 'red' : 'blue'}
                >
                  {newStatus === 'approved' ? 'Approve' : 
                   newStatus === 'rejected' ? 'Reject' : 
                   newStatus === 'archived' ? 'Archive' : 'Update Status'}
                </Button>
              </Group>
            </Stack>
          </Card>
        )}
      </Stack>
    </Modal>
  );
}
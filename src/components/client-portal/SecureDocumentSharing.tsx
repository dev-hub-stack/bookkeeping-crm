'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Text,
  Title,
  Button,
  Stack,
  Group,
  Paper,
  Badge,
  ActionIcon,
  Tooltip,
  Modal,
  TextInput,
  Textarea,
  Select,
  Alert,
  Progress,
  SimpleGrid,
  Menu,
} from '@mantine/core';
import {
  IconShare,
  IconDownload,
  IconEye,
  IconLock,
  IconClock,
  IconCheck,
  IconX,
  IconDots,
  IconLink,
  IconMail,
  IconCalendar,
  IconAlertCircle,
  IconShield,
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

interface SharedDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  sharedDate: Date;
  expiryDate?: Date;
  accessLevel: 'view' | 'download' | 'comment';
  status: 'active' | 'expired' | 'revoked';
  downloadCount: number;
  maxDownloads?: number;
  password?: boolean;
  sharedBy: string;
  lastAccessed?: Date;
  accessLog: Array<{
    timestamp: Date;
    action: 'viewed' | 'downloaded' | 'shared';
    ip?: string;
  }>;
}

interface ShareRequest {
  documentId: string;
  recipientEmail: string;
  accessLevel: 'view' | 'download' | 'comment';
  expiryDate?: Date;
  maxDownloads?: number;
  requirePassword: boolean;
  message?: string;
}

export function SecureDocumentSharing() {
  const [sharedDocuments, setSharedDocuments] = useState<SharedDocument[]>([]);
  const [shareOpened, { open: openShare, close: closeShare }] = useDisclosure(false);
  const [selectedDocument, setSelectedDocument] = useState<string>('');
  const [shareRequest, setShareRequest] = useState<Partial<ShareRequest>>({
    accessLevel: 'view',
    requirePassword: false,
  });
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    // Mock data - in real implementation, this would come from API
    const mockSharedDocuments: SharedDocument[] = [
      {
        id: '1',
        name: 'December_Financial_Report.pdf',
        type: 'PDF',
        size: '2.1 MB',
        sharedDate: new Date('2025-01-05'),
        expiryDate: new Date('2025-02-05'),
        accessLevel: 'download',
        status: 'active',
        downloadCount: 3,
        maxDownloads: 10,
        password: true,
        sharedBy: 'Sarah Johnson',
        lastAccessed: new Date('2025-01-08'),
        accessLog: [
          { timestamp: new Date('2025-01-08'), action: 'downloaded' },
          { timestamp: new Date('2025-01-07'), action: 'viewed' },
          { timestamp: new Date('2025-01-06'), action: 'viewed' },
        ],
      },
      {
        id: '2',
        name: 'Tax_Documents_Package.zip',
        type: 'ZIP',
        size: '15.3 MB',
        sharedDate: new Date('2025-01-03'),
        expiryDate: new Date('2025-03-03'),
        accessLevel: 'view',
        status: 'active',
        downloadCount: 0,
        password: false,
        sharedBy: 'Mike Chen',
        accessLog: [
          { timestamp: new Date('2025-01-04'), action: 'viewed' },
        ],
      },
      {
        id: '3',
        name: 'Quarterly_Review_Notes.docx',
        type: 'DOCX',
        size: '890 KB',
        sharedDate: new Date('2024-12-28'),
        expiryDate: new Date('2025-01-28'),
        accessLevel: 'comment',
        status: 'expired',
        downloadCount: 1,
        password: false,
        sharedBy: 'Sarah Johnson',
        lastAccessed: new Date('2025-01-02'),
        accessLog: [
          { timestamp: new Date('2025-01-02'), action: 'downloaded' },
          { timestamp: new Date('2024-12-30'), action: 'viewed' },
        ],
      },
    ];

    setSharedDocuments(mockSharedDocuments);
  }, []);

  const handleShare = async () => {
    if (!selectedDocument || !shareRequest.recipientEmail) return;

    setSharing(true);

    // Simulate sharing process
    await new Promise(resolve => setTimeout(resolve, 2000));

    // In real implementation, this would call API to create secure share
    console.log('Sharing document:', { selectedDocument, shareRequest });

    setSharing(false);
    closeShare();
    setSelectedDocument('');
    setShareRequest({ accessLevel: 'view', requirePassword: false });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'expired':
        return 'red';
      case 'revoked':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case 'view':
        return 'blue';
      case 'download':
        return 'green';
      case 'comment':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const isExpiringSoon = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const activeDocuments = sharedDocuments.filter(doc => doc.status === 'active');
  const expiredDocuments = sharedDocuments.filter(doc => doc.status === 'expired');
  const totalDownloads = sharedDocuments.reduce((sum, doc) => sum + doc.downloadCount, 0);

  return (
    <Stack gap="xl">
      {/* Header with Stats */}
      <Group justify="space-between">
        <div>
          <Title order={2}>Secure Document Sharing</Title>
          <Text c="dimmed">Securely share documents with controlled access</Text>
        </div>
        <Button leftSection={<IconShare size={16} />} onClick={openShare}>
          Share Document
        </Button>
      </Group>

      {/* Stats Cards */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
        <Card withBorder>
          <Group justify="space-between">
            <div>
              <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                Active Shares
              </Text>
              <Text fw={700} size="xl">
                {activeDocuments.length}
              </Text>
            </div>
            <IconShield size={24} color="var(--mantine-color-green-6)" />
          </Group>
        </Card>

        <Card withBorder>
          <Group justify="space-between">
            <div>
              <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                Total Downloads
              </Text>
              <Text fw={700} size="xl">
                {totalDownloads}
              </Text>
            </div>
            <IconDownload size={24} color="var(--mantine-color-blue-6)" />
          </Group>
        </Card>

        <Card withBorder>
          <Group justify="space-between">
            <div>
              <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                Expiring Soon
              </Text>
              <Text fw={700} size="xl">
                {activeDocuments.filter(doc => isExpiringSoon(doc.expiryDate)).length}
              </Text>
            </div>
            <IconClock size={24} color="var(--mantine-color-orange-6)" />
          </Group>
        </Card>

        <Card withBorder>
          <Group justify="space-between">
            <div>
              <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                Expired
              </Text>
              <Text fw={700} size="xl">
                {expiredDocuments.length}
              </Text>
            </div>
            <IconX size={24} color="var(--mantine-color-red-6)" />
          </Group>
        </Card>
      </SimpleGrid>

      {/* Expiring Soon Alert */}
      {activeDocuments.some(doc => isExpiringSoon(doc.expiryDate)) && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          title="Documents Expiring Soon"
          color="orange"
        >
          You have {activeDocuments.filter(doc => isExpiringSoon(doc.expiryDate)).length} document(s) 
          that will expire within the next 7 days. Consider extending their access period.
        </Alert>
      )}

      {/* Shared Documents List */}
      <Card withBorder>
        <Group justify="space-between" mb="md">
          <Title order={3}>Shared Documents</Title>
          <Group>
            <Badge color="green" variant="light">
              {activeDocuments.length} Active
            </Badge>
            <Badge color="red" variant="light">
              {expiredDocuments.length} Expired
            </Badge>
          </Group>
        </Group>

        <Stack gap="md">
          {sharedDocuments.map((document) => (
            <Paper key={document.id} withBorder p="md">
              <Group justify="space-between" mb="xs">
                <Group>
                  <div>
                    <Text fw={500} size="sm">
                      {document.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {document.type} • {document.size} • Shared by {document.sharedBy}
                    </Text>
                  </div>
                </Group>
                <Group>
                  <Badge color={getStatusColor(document.status)} size="sm">
                    {document.status}
                  </Badge>
                  <Badge color={getAccessLevelColor(document.accessLevel)} size="sm">
                    {document.accessLevel}
                  </Badge>
                  {document.password && (
                    <Tooltip label="Password Protected">
                      <IconLock size={16} color="var(--mantine-color-yellow-6)" />
                    </Tooltip>
                  )}
                </Group>
              </Group>

              <Group justify="space-between" mb="md">
                <Group gap="xl">
                  <div>
                    <Text size="xs" c="dimmed">Shared Date</Text>
                    <Text size="sm">{document.sharedDate.toLocaleDateString()}</Text>
                  </div>
                  {document.expiryDate && (
                    <div>
                      <Text size="xs" c="dimmed">Expires</Text>
                      <Text 
                        size="sm" 
                        c={document.status === 'expired' ? 'red' : isExpiringSoon(document.expiryDate) ? 'orange' : undefined}
                      >
                        {document.expiryDate.toLocaleDateString()}
                      </Text>
                    </div>
                  )}
                  <div>
                    <Text size="xs" c="dimmed">Downloads</Text>
                    <Text size="sm">
                      {document.downloadCount}
                      {document.maxDownloads && ` / ${document.maxDownloads}`}
                    </Text>
                  </div>
                  {document.lastAccessed && (
                    <div>
                      <Text size="xs" c="dimmed">Last Accessed</Text>
                      <Text size="sm">{document.lastAccessed.toLocaleDateString()}</Text>
                    </div>
                  )}
                </Group>
                <Menu>
                  <Menu.Target>
                    <ActionIcon variant="light">
                      <IconDots size={16} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item leftSection={<IconEye size={14} />}>
                      View Access Log
                    </Menu.Item>
                    <Menu.Item leftSection={<IconLink size={14} />}>
                      Copy Share Link
                    </Menu.Item>
                    <Menu.Item leftSection={<IconMail size={14} />}>
                      Resend Email
                    </Menu.Item>
                    <Menu.Item leftSection={<IconCalendar size={14} />}>
                      Extend Expiry
                    </Menu.Item>
                    <Menu.Divider />
                    <Menu.Item leftSection={<IconX size={14} />} color="red">
                      Revoke Access
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>

              {/* Download Progress */}
              {document.maxDownloads && (
                <div>
                  <Group justify="space-between" mb="xs">
                    <Text size="xs" c="dimmed">Download Usage</Text>
                    <Text size="xs" c="dimmed">
                      {document.downloadCount} / {document.maxDownloads}
                    </Text>
                  </Group>
                  <Progress 
                    value={(document.downloadCount / document.maxDownloads) * 100} 
                    size="sm"
                    color={document.downloadCount >= document.maxDownloads ? 'red' : 'blue'}
                  />
                </div>
              )}
            </Paper>
          ))}
        </Stack>
      </Card>

      {/* Share Document Modal */}
      <Modal opened={shareOpened} onClose={closeShare} title="Share Document Securely" size="lg">
        <Stack gap="md">
          <Select
            label="Document to Share"
            placeholder="Select a document"
            data={[
              { value: 'doc1', label: 'Financial Report - December 2024.pdf' },
              { value: 'doc2', label: 'Tax Summary - Q4 2024.xlsx' },
              { value: 'doc3', label: 'Meeting Notes - January 2025.docx' },
            ]}
            value={selectedDocument}
            onChange={(value) => setSelectedDocument(value || '')}
            required
          />

          <TextInput
            label="Recipient Email"
            placeholder="client@example.com"
            value={shareRequest.recipientEmail || ''}
            onChange={(e) => setShareRequest(prev => ({ ...prev, recipientEmail: e.target.value }))}
            required
          />

          <Select
            label="Access Level"
            data={[
              { value: 'view', label: 'View Only - Can view but not download' },
              { value: 'download', label: 'Download - Can view and download' },
              { value: 'comment', label: 'Comment - Can view, download, and add comments' },
            ]}
            value={shareRequest.accessLevel}
            onChange={(value) => setShareRequest(prev => ({ ...prev, accessLevel: value as any }))}
            required
          />

          <Group grow>
            <TextInput
              label="Expiry Date (Optional)"
              type="date"
              value={shareRequest.expiryDate?.toISOString().split('T')[0] || ''}
              onChange={(e) => setShareRequest(prev => ({ 
                ...prev, 
                expiryDate: e.target.value ? new Date(e.target.value) : undefined 
              }))}
            />
            <TextInput
              label="Max Downloads (Optional)"
              type="number"
              placeholder="Unlimited"
              value={shareRequest.maxDownloads || ''}
              onChange={(e) => setShareRequest(prev => ({ 
                ...prev, 
                maxDownloads: e.target.value ? parseInt(e.target.value) : undefined 
              }))}
            />
          </Group>

          <Textarea
            label="Message (Optional)"
            placeholder="Add a personal message to include with the share notification..."
            value={shareRequest.message || ''}
            onChange={(e) => setShareRequest(prev => ({ ...prev, message: e.target.value }))}
            minRows={3}
          />

          <Alert
            icon={<IconShield size={16} />}
            title="Security Features"
            color="blue"
          >
            <Text size="sm">
              • All shared documents are encrypted in transit and at rest<br/>
              • Access is logged and monitored<br/>
              • Links can be revoked at any time<br/>
              • Optional password protection available
            </Text>
          </Alert>

          {sharing && (
            <Progress value={100} animated />
          )}

          <Group justify="flex-end">
            <Button variant="light" onClick={closeShare} disabled={sharing}>
              Cancel
            </Button>
            <Button
              leftSection={<IconShare size={16} />}
              onClick={handleShare}
              disabled={!selectedDocument || !shareRequest.recipientEmail || sharing}
              loading={sharing}
            >
              Share Securely
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
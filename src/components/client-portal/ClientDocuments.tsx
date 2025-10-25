'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Card,
  Text,
  Title,
  Button,
  Stack,
  Group,
  SimpleGrid,
  Paper,
  Badge,
  ActionIcon,
  Tooltip,
  Modal,
  FileInput,
  Select,
  Textarea,
  Progress,
  Alert,
  Menu,
  TextInput,
  Tabs,
} from '@mantine/core';
import {
  IconUpload,
  IconDownload,
  IconEye,
  IconTrash,
  IconFile,
  IconFileText,
  IconFileSpreadsheet,
  IconPhoto,
  IconSearch,
  IconFilter,
  IconDots,
  IconEdit,
  IconShare,
  IconClock,
  IconCheck,
  IconX,
  IconAlertCircle,
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { Dropzone, FileWithPath } from '@mantine/dropzone';

interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  size: string;
  uploadDate: Date;
  status: 'pending_review' | 'approved' | 'needs_revision' | 'rejected';
  uploadedBy: string;
  reviewedBy?: string;
  reviewDate?: Date;
  comments?: string;
  version: number;
  tags: string[];
  isRequired: boolean;
  dueDate?: Date;
}

interface DocumentCategory {
  id: string;
  name: string;
  description: string;
  requiredDocuments: string[];
  icon: React.ReactNode;
}

export function ClientDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [uploadOpened, { open: openUpload, close: closeUpload }] = useDisclosure(false);
  const [selectedFiles, setSelectedFiles] = useState<FileWithPath[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [uploadNotes, setUploadNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Mock data - in real implementation, this would come from API
    const mockCategories: DocumentCategory[] = [
      {
        id: 'bank-statements',
        name: 'Bank Statements',
        description: 'Monthly bank statements and reconciliation documents',
        requiredDocuments: ['December 2024 Bank Statement'],
        icon: <IconFileText size={20} />,
      },
      {
        id: 'receipts',
        name: 'Receipts & Invoices',
        description: 'Business expense receipts and vendor invoices',
        requiredDocuments: [],
        icon: <IconFile size={20} />,
      },
      {
        id: 'tax-documents',
        name: 'Tax Documents',
        description: '1099s, W-2s, and other tax-related documents',
        requiredDocuments: ['2024 1099-MISC Forms', '2024 W-2 Forms'],
        icon: <IconFileSpreadsheet size={20} />,
      },
      {
        id: 'contracts',
        name: 'Contracts & Agreements',
        description: 'Client contracts, vendor agreements, and legal documents',
        requiredDocuments: [],
        icon: <IconFileText size={20} />,
      },
    ];

    const mockDocuments: Document[] = [
      {
        id: '1',
        name: 'December_2024_Bank_Statement.pdf',
        type: 'PDF',
        category: 'bank-statements',
        size: '2.3 MB',
        uploadDate: new Date('2025-01-05'),
        status: 'approved',
        uploadedBy: 'You',
        reviewedBy: 'Sarah Johnson',
        reviewDate: new Date('2025-01-06'),
        comments: 'Statement looks good, all transactions accounted for.',
        version: 1,
        tags: ['December', '2024', 'Bank Statement'],
        isRequired: true,
      },
      {
        id: '2',
        name: 'Q4_Expense_Receipts.zip',
        type: 'ZIP',
        category: 'receipts',
        size: '15.7 MB',
        uploadDate: new Date('2025-01-03'),
        status: 'pending_review',
        uploadedBy: 'You',
        version: 1,
        tags: ['Q4', '2024', 'Expenses', 'Receipts'],
        isRequired: false,
      },
      {
        id: '3',
        name: '2024_1099_Forms.pdf',
        type: 'PDF',
        category: 'tax-documents',
        size: '1.2 MB',
        uploadDate: new Date('2025-01-02'),
        status: 'needs_revision',
        uploadedBy: 'You',
        reviewedBy: 'Mike Chen',
        reviewDate: new Date('2025-01-04'),
        comments: 'Please ensure all 1099s are included. Missing contractor ABC Corp.',
        version: 2,
        tags: ['2024', '1099', 'Tax Forms'],
        isRequired: true,
        dueDate: new Date('2025-02-01'),
      },
      {
        id: '4',
        name: 'Office_Lease_Agreement.pdf',
        type: 'PDF',
        category: 'contracts',
        size: '890 KB',
        uploadDate: new Date('2024-12-28'),
        status: 'approved',
        uploadedBy: 'You',
        reviewedBy: 'Sarah Johnson',
        reviewDate: new Date('2024-12-29'),
        version: 1,
        tags: ['Lease', 'Office', 'Contract'],
        isRequired: false,
      },
    ];

    setCategories(mockCategories);
    setDocuments(mockDocuments);
  }, []);

  const handleFileUpload = async () => {
    if (selectedFiles.length === 0 || !selectedCategory) return;

    setUploading(true);

    // Simulate upload process
    await new Promise(resolve => setTimeout(resolve, 2000));

    const newDocuments = selectedFiles.map((file, index) => ({
      id: `${Date.now()}_${index}`,
      name: file.name,
      type: file.name.split('.').pop()?.toUpperCase() || 'Unknown',
      category: selectedCategory,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      uploadDate: new Date(),
      status: 'pending_review' as const,
      uploadedBy: 'You',
      version: 1,
      tags: [],
      isRequired: false,
    }));

    setDocuments(prev => [...newDocuments, ...prev]);
    setSelectedFiles([]);
    setSelectedCategory('');
    setUploadNotes('');
    setUploading(false);
    closeUpload();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'green';
      case 'pending_review':
        return 'yellow';
      case 'needs_revision':
        return 'orange';
      case 'rejected':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <IconCheck size={14} />;
      case 'pending_review':
        return <IconClock size={14} />;
      case 'needs_revision':
        return <IconAlertCircle size={14} />;
      case 'rejected':
        return <IconX size={14} />;
      default:
        return <IconClock size={14} />;
    }
  };

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <IconFileText size={20} color="var(--mantine-color-red-6)" />;
      case 'xlsx':
      case 'xls':
      case 'csv':
        return <IconFileSpreadsheet size={20} color="var(--mantine-color-green-6)" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <IconPhoto size={20} color="var(--mantine-color-blue-6)" />;
      default:
        return <IconFile size={20} />;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'required' && doc.isRequired) ||
                      (activeTab === 'pending' && doc.status === 'pending_review') ||
                      (activeTab === 'approved' && doc.status === 'approved');

    return matchesSearch && matchesStatus && matchesCategory && matchesTab;
  });

  const requiredDocuments = categories.flatMap(cat => 
    cat.requiredDocuments.map(reqDoc => ({
      name: reqDoc,
      category: cat.name,
      uploaded: documents.some(doc => 
        doc.category === cat.id && 
        doc.name.toLowerCase().includes(reqDoc.toLowerCase()) &&
        doc.status === 'approved'
      )
    }))
  );

  const pendingCount = documents.filter(doc => doc.status === 'pending_review').length;
  const needsRevisionCount = documents.filter(doc => doc.status === 'needs_revision').length;

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" mb="xl">
        <div>
          <Title order={1}>Documents</Title>
          <Text c="dimmed">Upload and manage your business documents</Text>
        </div>
        <Button leftSection={<IconUpload size={16} />} onClick={openUpload}>
          Upload Documents
        </Button>
      </Group>

      {/* Alerts */}
      {needsRevisionCount > 0 && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          title="Action Required"
          color="orange"
          mb="md"
        >
          You have {needsRevisionCount} document(s) that need revision. Please review the comments and resubmit.
        </Alert>
      )}

      {/* Required Documents Status */}
      {requiredDocuments.length > 0 && (
        <Card withBorder mb="xl">
          <Title order={3} mb="md">Required Documents</Title>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
            {requiredDocuments.map((reqDoc, index) => (
              <Paper key={index} withBorder p="md">
                <Group justify="space-between" mb="xs">
                  <Text fw={500} size="sm">{reqDoc.name}</Text>
                  {reqDoc.uploaded ? (
                    <Badge color="green" size="sm">
                      <IconCheck size={12} />
                    </Badge>
                  ) : (
                    <Badge color="red" size="sm">
                      Missing
                    </Badge>
                  )}
                </Group>
                <Text size="xs" c="dimmed">{reqDoc.category}</Text>
              </Paper>
            ))}
          </SimpleGrid>
        </Card>
      )}

      {/* Filters and Search */}
      <Card withBorder mb="xl">
        <Group justify="space-between" mb="md">
          <TextInput
            placeholder="Search documents..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, maxWidth: 300 }}
          />
          <Group>
            <Select
              placeholder="Status"
              leftSection={<IconFilter size={16} />}
              data={[
                { value: 'all', label: 'All Status' },
                { value: 'pending_review', label: 'Pending Review' },
                { value: 'approved', label: 'Approved' },
                { value: 'needs_revision', label: 'Needs Revision' },
                { value: 'rejected', label: 'Rejected' },
              ]}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value || '')}
              clearable
            />
            <Select
              placeholder="Category"
              data={[
                { value: 'all', label: 'All Categories' },
                ...categories.map(cat => ({ value: cat.id, label: cat.name })),
              ]}
              value={categoryFilter}
              onChange={(value) => setCategoryFilter(value || '')}
              clearable
            />
          </Group>
        </Group>

        <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'all')}>
          <Tabs.List>
            <Tabs.Tab value="all">All Documents ({documents.length})</Tabs.Tab>
            <Tabs.Tab value="required">Required ({requiredDocuments.filter(r => !r.uploaded).length})</Tabs.Tab>
            <Tabs.Tab value="pending">Pending Review ({pendingCount})</Tabs.Tab>
            <Tabs.Tab value="approved">Approved ({documents.filter(d => d.status === 'approved').length})</Tabs.Tab>
          </Tabs.List>
        </Tabs>
      </Card>

      {/* Documents Grid */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        {filteredDocuments.map((document) => (
          <Card key={document.id} withBorder>
            <Group justify="space-between" mb="xs">
              <Group gap="xs">
                {getFileIcon(document.type)}
                <Text fw={500} size="sm" lineClamp={1}>
                  {document.name}
                </Text>
              </Group>
              <Menu>
                <Menu.Target>
                  <ActionIcon variant="light" size="sm">
                    <IconDots size={14} />
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item leftSection={<IconEye size={14} />}>
                    View
                  </Menu.Item>
                  <Menu.Item leftSection={<IconDownload size={14} />}>
                    Download
                  </Menu.Item>
                  <Menu.Item leftSection={<IconShare size={14} />}>
                    Share
                  </Menu.Item>
                  <Menu.Item leftSection={<IconEdit size={14} />}>
                    Edit Details
                  </Menu.Item>
                  <Menu.Divider />
                  <Menu.Item leftSection={<IconTrash size={14} />} color="red">
                    Delete
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Group>

            <Group justify="space-between" mb="xs">
              <Badge color={getStatusColor(document.status)} size="sm">
                {getStatusIcon(document.status)}
                <span style={{ marginLeft: 4 }}>
                  {document.status.replace('_', ' ')}
                </span>
              </Badge>
              {document.isRequired && (
                <Badge color="red" size="sm">
                  Required
                </Badge>
              )}
            </Group>

            <Text size="xs" c="dimmed" mb="xs">
              {categories.find(cat => cat.id === document.category)?.name} • {document.type} • {document.size}
            </Text>

            <Text size="xs" c="dimmed" mb="xs">
              Uploaded: {document.uploadDate.toLocaleDateString()}
            </Text>

            {document.dueDate && (
              <Text size="xs" c={document.dueDate < new Date() ? 'red' : 'dimmed'} mb="xs">
                Due: {document.dueDate.toLocaleDateString()}
              </Text>
            )}

            {document.comments && (
              <Paper withBorder p="xs" mb="xs">
                <Text size="xs" fw={500} mb="xs">Review Comments:</Text>
                <Text size="xs" c="dimmed">{document.comments}</Text>
                {document.reviewedBy && (
                  <Text size="xs" c="dimmed" mt="xs">
                    - {document.reviewedBy}
                  </Text>
                )}
              </Paper>
            )}

            <Group justify="space-between" mt="md">
              <Group gap="xs">
                <Tooltip label="View Document">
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
              <Text size="xs" c="dimmed">
                v{document.version}
              </Text>
            </Group>
          </Card>
        ))}
      </SimpleGrid>

      {filteredDocuments.length === 0 && (
        <Paper withBorder p="xl" style={{ textAlign: 'center' }}>
          <Text c="dimmed" size="lg" mb="md">No documents found</Text>
          <Text c="dimmed" size="sm">
            {searchQuery || statusFilter !== 'all' || categoryFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Upload your first document to get started'
            }
          </Text>
        </Paper>
      )}

      {/* Upload Modal */}
      <Modal opened={uploadOpened} onClose={closeUpload} title="Upload Documents" size="lg">
        <Stack gap="md">
          <Dropzone
            onDrop={setSelectedFiles}
            accept={['application/pdf', 'image/*', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv']}
            maxSize={50 * 1024 ** 2} // 50MB
          >
            <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
              <Dropzone.Accept>
                <IconUpload size={52} stroke={1.5} />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <IconX size={52} stroke={1.5} />
              </Dropzone.Reject>
              <Dropzone.Idle>
                <IconUpload size={52} stroke={1.5} />
              </Dropzone.Idle>

              <div>
                <Text size="xl" inline>
                  Drag files here or click to select files
                </Text>
                <Text size="sm" c="dimmed" inline mt={7}>
                  Attach up to 10 files, each file should not exceed 50MB
                </Text>
              </div>
            </Group>
          </Dropzone>

          {selectedFiles.length > 0 && (
            <Stack gap="xs">
              <Text fw={500}>Selected Files:</Text>
              {selectedFiles.map((file, index) => (
                <Group key={index} justify="space-between">
                  <Group gap="xs">
                    {getFileIcon(file.name.split('.').pop() || '')}
                    <Text size="sm">{file.name}</Text>
                    <Text size="xs" c="dimmed">
                      ({(file.size / 1024 / 1024).toFixed(1)} MB)
                    </Text>
                  </Group>
                  <ActionIcon
                    color="red"
                    variant="light"
                    size="sm"
                    onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))}
                  >
                    <IconTrash size={14} />
                  </ActionIcon>
                </Group>
              ))}
            </Stack>
          )}

          <Select
            label="Category"
            placeholder="Select document category"
            data={categories.map(cat => ({ value: cat.id, label: cat.name }))}
            value={selectedCategory}
            onChange={(value) => setSelectedCategory(value || '')}
            required
          />

          <Textarea
            label="Notes (Optional)"
            placeholder="Add any notes about these documents..."
            value={uploadNotes}
            onChange={(e) => setUploadNotes(e.target.value)}
            minRows={3}
          />

          {uploading && (
            <Progress value={100} animated />
          )}

          <Group justify="flex-end">
            <Button variant="light" onClick={closeUpload} disabled={uploading}>
              Cancel
            </Button>
            <Button
              leftSection={<IconUpload size={16} />}
              onClick={handleFileUpload}
              disabled={selectedFiles.length === 0 || !selectedCategory || uploading}
              loading={uploading}
            >
              Upload Documents
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
}
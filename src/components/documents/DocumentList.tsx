'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  Text,
  Badge,
  Group,
  ActionIcon,
  TextInput,
  Select,
  Button,
  Stack,
  Card,
  Tooltip,
  Pagination,
  Loader,
  Center,
  Box,
  MultiSelect,
  Menu,
  Avatar,
  Progress,
} from '@mantine/core';
import {
  IconSearch,
  IconEye,
  IconDownload,
  IconEdit,
  IconTrash,
  IconPlus,
  IconFilter,
  IconFilterOff,
  IconDots,
  IconCheck,
  IconX,
  IconFileText,
  IconFile,
  IconFileSpreadsheet,
  IconPhoto,
} from '@tabler/icons-react';
import { Document } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface DocumentListProps {
  clientId?: string;
  companyId?: string;
  taskId?: string;
  onDocumentSelect?: (document: Document) => void;
  onUploadDocument?: () => void;
  onEditDocument?: (document: Document) => void;
  onDeleteDocument?: (document: Document) => void;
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

const availableTags = [
  'urgent', 'reviewed', 'quarterly', 'annual', 'monthly', 'client-provided',
  'internal', 'draft', 'final', 'signed', 'pending-signature', 'archived'
];

export function DocumentList({ 
  clientId, 
  companyId, 
  taskId, 
  onDocumentSelect, 
  onUploadDocument, 
  onEditDocument,
  onDeleteDocument 
}: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [tagFilters, setTagFilters] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadDocuments();
  }, [clientId, companyId, taskId]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (clientId) filters.clientId = clientId;
      if (companyId) filters.companyId = companyId;
      if (taskId) filters.taskId = taskId;
      
      const documentsData = await MockAPI.getDocuments(filters);
      setDocuments(documentsData);
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (document: Document, newStatus: Document['status']) => {
    try {
      await MockAPI.updateDocumentStatus(document.id, newStatus, 'current-user-id');
      await loadDocuments(); // Reload to get updated data
    } catch (error) {
      console.error('Failed to update document status:', error);
    }
  };

  const handleDelete = async (document: Document) => {
    if (window.confirm(`Are you sure you want to delete "${document.originalName}"?`)) {
      try {
        await MockAPI.deleteDocument(document.id);
        await loadDocuments();
        onDeleteDocument?.(document);
      } catch (error) {
        console.error('Failed to delete document:', error);
      }
    }
  };

  // Filter documents based on search and filters
  const filteredDocuments = documents.filter(document => {
    const matchesSearch = 
      document.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      document.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = !categoryFilter || document.category === categoryFilter;
    const matchesStatus = !statusFilter || document.status === statusFilter;
    const matchesTags = tagFilters.length === 0 || 
      tagFilters.some(tag => document.tags.includes(tag));

    return matchesSearch && matchesCategory && matchesStatus && matchesTags;
  });

  // Pagination
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDocuments = filteredDocuments.slice(startIndex, startIndex + itemsPerPage);

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
    setStatusFilter('');
    setTagFilters([]);
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || categoryFilter || statusFilter || tagFilters.length > 0;

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <IconFileText size={16} color="red" />;
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return <IconFileSpreadsheet size={16} color="green" />;
    if (mimeType.includes('image')) return <IconPhoto size={16} color="blue" />;
    return <IconFile size={16} />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
      {/* Header with search and filters */}
      <Card withBorder p="md">
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Documents ({filteredDocuments.length})
          </Text>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={onUploadDocument}
          >
            Upload Document
          </Button>
        </Group>

        <Stack gap="md">
          <Group gap="md">
            <TextInput
              placeholder="Search documents..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              style={{ flex: 1 }}
            />
            
            <Select
              placeholder="Category"
              data={Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))}
              value={categoryFilter}
              onChange={(value) => setCategoryFilter(value || '')}
              clearable
              w={180}
            />

            <Select
              placeholder="Status"
              data={[
                { value: 'pending', label: 'Pending' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
                { value: 'archived', label: 'Archived' },
              ]}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value || '')}
              clearable
              w={120}
            />

            {hasActiveFilters && (
              <Tooltip label="Clear all filters">
                <ActionIcon
                  variant="light"
                  color="gray"
                  onClick={clearFilters}
                >
                  <IconFilterOff size={16} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>

          <MultiSelect
            placeholder="Filter by tags"
            data={availableTags}
            value={tagFilters}
            onChange={setTagFilters}
            clearable
            searchable
            maxDropdownHeight={200}
          />
        </Stack>
      </Card>

      {/* Document table */}
      <Card withBorder>
        {paginatedDocuments.length === 0 ? (
          <Center h={200}>
            <Stack align="center" gap="sm">
              <IconFileText size={48} color="gray" />
              <Text c="dimmed">
                {hasActiveFilters ? 'No documents match your filters' : 'No documents found'}
              </Text>
              {hasActiveFilters && (
                <Button variant="light" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </Stack>
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={900}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Document</Table.Th>
                  <Table.Th>Category</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Tags</Table.Th>
                  <Table.Th>Size</Table.Th>
                  <Table.Th>Uploaded</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedDocuments.map((document) => (
                  <Table.Tr key={document.id}>
                    <Table.Td>
                      <Group gap="sm">
                        {getFileIcon(document.mimeType)}
                        <Box>
                          <Text fw={500} size="sm">
                            {document.originalName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {document.mimeType}
                          </Text>
                        </Box>
                      </Group>
                    </Table.Td>

                    <Table.Td>
                      <Badge variant="light">
                        {categoryLabels[document.category]}
                      </Badge>
                    </Table.Td>

                    <Table.Td>
                      <Badge
                        color={statusColors[document.status]}
                        variant="light"
                        tt="capitalize"
                      >
                        {document.status}
                      </Badge>
                    </Table.Td>

                    <Table.Td>
                      <Group gap={4}>
                        {document.tags.slice(0, 2).map(tag => (
                          <Badge key={tag} size="xs" variant="outline">
                            {tag}
                          </Badge>
                        ))}
                        {document.tags.length > 2 && (
                          <Badge size="xs" variant="outline">
                            +{document.tags.length - 2}
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>

                    <Table.Td>
                      <Text size="sm">{formatFileSize(document.size)}</Text>
                    </Table.Td>

                    <Table.Td>
                      <Box>
                        <Text size="sm">{document.createdAt.toLocaleDateString()}</Text>
                        <Text size="xs" c="dimmed">
                          {document.createdAt.toLocaleTimeString()}
                        </Text>
                      </Box>
                    </Table.Td>

                    <Table.Td>
                      <Group gap="xs">
                        <Tooltip label="View document">
                          <ActionIcon
                            variant="light"
                            size="sm"
                            onClick={() => onDocumentSelect?.(document)}
                          >
                            <IconEye size={16} />
                          </ActionIcon>
                        </Tooltip>
                        
                        <Tooltip label="Download">
                          <ActionIcon
                            variant="light"
                            size="sm"
                            onClick={() => window.open(document.url, '_blank')}
                          >
                            <IconDownload size={16} />
                          </ActionIcon>
                        </Tooltip>

                        <Menu shadow="md" width={200}>
                          <Menu.Target>
                            <ActionIcon variant="light" size="sm">
                              <IconDots size={16} />
                            </ActionIcon>
                          </Menu.Target>

                          <Menu.Dropdown>
                            <Menu.Label>Actions</Menu.Label>
                            <Menu.Item
                              leftSection={<IconEdit size={14} />}
                              onClick={() => onEditDocument?.(document)}
                            >
                              Edit
                            </Menu.Item>
                            
                            {document.status === 'pending' && (
                              <>
                                <Menu.Item
                                  leftSection={<IconCheck size={14} />}
                                  color="green"
                                  onClick={() => handleStatusUpdate(document, 'approved')}
                                >
                                  Approve
                                </Menu.Item>
                                <Menu.Item
                                  leftSection={<IconX size={14} />}
                                  color="red"
                                  onClick={() => handleStatusUpdate(document, 'rejected')}
                                >
                                  Reject
                                </Menu.Item>
                              </>
                            )}
                            
                            <Menu.Divider />
                            <Menu.Item
                              leftSection={<IconTrash size={14} />}
                              color="red"
                              onClick={() => handleDelete(document)}
                            >
                              Delete
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={totalPages}
              size="sm"
            />
          </Group>
        )}
      </Card>
    </Stack>
  );
}
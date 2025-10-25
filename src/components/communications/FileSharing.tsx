'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  Button,
  Modal,
  TextInput,
  Textarea,
  Select,
  MultiSelect,
  FileInput,
  Badge,
  ActionIcon,
  ScrollArea,
  Paper,
  Avatar,
  Divider,
  Grid,
  Tooltip,
  Menu,
  Progress,
  Alert,
  Tabs,
  UnstyledButton,
  Box,
  Checkbox,
} from '@mantine/core';
import {
  IconUpload,
  IconFile,
  IconFolder,
  IconDownload,
  IconShare,
  IconTrash,
  IconEdit,
  IconEye,
  IconClock,
  IconUsers,
  IconLock,
  IconDots,
  IconSearch,
  IconFilter,
  IconPlus,
  IconFolderPlus,
  IconLink,
  IconHistory,
  IconStar,
  IconStarFilled,
  IconCheck,
  IconX,
  IconAlertCircle,
} from '@tabler/icons-react';
import { User, Client, Company } from '@/lib/sample-data/types';
import { generateUsers, generateClients, generateCompanies } from '@/lib/sample-data/generators';

interface SharedFile {
  id: string;
  name: string;
  originalName: string;
  type: string;
  size: number;
  folderId?: string;
  uploadedBy: string;
  sharedWith: string[];
  clientId?: string;
  companyId?: string;
  permissions: {
    canView: boolean;
    canDownload: boolean;
    canEdit: boolean;
    canShare: boolean;
  };
  isPublic: boolean;
  publicLink?: string;
  expiresAt?: Date;
  version: number;
  versions: FileVersion[];
  tags: string[];
  description?: string;
  isStarred: boolean;
  downloadCount: number;
  lastAccessed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface FileVersion {
  id: string;
  version: number;
  uploadedBy: string;
  uploadedAt: Date;
  size: number;
  changeNote?: string;
}

interface FileFolder {
  id: string;
  name: string;
  parentId?: string;
  createdBy: string;
  sharedWith: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface FileSharingProps {
  className?: string;
}

export function FileSharing({ className }: FileSharingProps) {
  const [users] = useState<User[]>(() => generateUsers(8));
  const [clients] = useState<Client[]>(() => generateClients(10));
  const [companies] = useState<Company[]>(() => generateCompanies(clients, 12));
  
  const [activeTab, setActiveTab] = useState('all');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<SharedFile | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  // Form states
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadTags, setUploadTags] = useState<string[]>([]);
  const [uploadClientId, setUploadClientId] = useState('');
  const [uploadCompanyId, setUploadCompanyId] = useState('');
  const [shareWith, setShareWith] = useState<string[]>([]);
  const [sharePermissions, setSharePermissions] = useState({
    canView: true,
    canDownload: true,
    canEdit: false,
    canShare: false,
  });
  const [shareExpiry, setShareExpiry] = useState<Date | null>(null);
  const [newFolderName, setNewFolderName] = useState('');

  // Sample folders
  const [folders, setFolders] = useState<FileFolder[]>([
    {
      id: 'client-docs',
      name: 'Client Documents',
      createdBy: users[0].id,
      sharedWith: users.map(u => u.id),
      isPublic: false,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'templates',
      name: 'Templates',
      createdBy: users[0].id,
      sharedWith: users.map(u => u.id),
      isPublic: true,
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-05'),
    },
    {
      id: 'team-resources',
      name: 'Team Resources',
      createdBy: users[0].id,
      sharedWith: users.filter(u => u.role !== 'client_portal').map(u => u.id),
      isPublic: false,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
  ]);

  // Sample files
  const [files, setFiles] = useState<SharedFile[]>([
    {
      id: '1',
      name: 'monthly_report_template.xlsx',
      originalName: 'Monthly Report Template.xlsx',
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      size: 245760,
      folderId: 'templates',
      uploadedBy: users[0].id,
      sharedWith: users.map(u => u.id),
      permissions: {
        canView: true,
        canDownload: true,
        canEdit: false,
        canShare: true,
      },
      isPublic: true,
      publicLink: 'https://share.bookkeepingfirm.com/abc123',
      version: 2,
      versions: [
        {
          id: 'v1',
          version: 1,
          uploadedBy: users[0].id,
          uploadedAt: new Date('2024-01-15'),
          size: 240000,
        },
        {
          id: 'v2',
          version: 2,
          uploadedBy: users[1].id,
          uploadedAt: new Date('2024-01-20'),
          size: 245760,
          changeNote: 'Updated formatting and added new sections',
        },
      ],
      tags: ['template', 'monthly', 'report'],
      description: 'Standard monthly report template for all clients',
      isStarred: true,
      downloadCount: 23,
      lastAccessed: new Date('2024-01-25'),
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20'),
    },
    {
      id: '2',
      name: 'acme_corp_tax_docs.pdf',
      originalName: 'Acme Corp - Tax Documents 2023.pdf',
      type: 'application/pdf',
      size: 1024000,
      folderId: 'client-docs',
      uploadedBy: users[2].id,
      sharedWith: [users[0].id, users[1].id, clients[0].id],
      clientId: clients[0].id,
      companyId: companies[0].id,
      permissions: {
        canView: true,
        canDownload: true,
        canEdit: false,
        canShare: false,
      },
      isPublic: false,
      version: 1,
      versions: [
        {
          id: 'v1',
          version: 1,
          uploadedBy: users[2].id,
          uploadedAt: new Date('2024-01-18'),
          size: 1024000,
        },
      ],
      tags: ['tax', 'acme-corp', '2023'],
      description: 'Tax documents for Acme Corp 2023 filing',
      isStarred: false,
      downloadCount: 5,
      lastAccessed: new Date('2024-01-22'),
      createdAt: new Date('2024-01-18'),
      updatedAt: new Date('2024-01-18'),
    },
    {
      id: '3',
      name: 'team_handbook.docx',
      originalName: 'Team Handbook 2024.docx',
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: 512000,
      folderId: 'team-resources',
      uploadedBy: users[0].id,
      sharedWith: users.filter(u => u.role !== 'client_portal').map(u => u.id),
      permissions: {
        canView: true,
        canDownload: true,
        canEdit: true,
        canShare: true,
      },
      isPublic: false,
      version: 3,
      versions: [
        {
          id: 'v1',
          version: 1,
          uploadedBy: users[0].id,
          uploadedAt: new Date('2024-01-01'),
          size: 480000,
        },
        {
          id: 'v2',
          version: 2,
          uploadedBy: users[0].id,
          uploadedAt: new Date('2024-01-10'),
          size: 500000,
          changeNote: 'Added new policies and procedures',
        },
        {
          id: 'v3',
          version: 3,
          uploadedBy: users[1].id,
          uploadedAt: new Date('2024-01-20'),
          size: 512000,
          changeNote: 'Updated contact information and org chart',
        },
      ],
      tags: ['handbook', 'team', 'policies'],
      description: 'Complete team handbook with policies and procedures',
      isStarred: true,
      downloadCount: 15,
      lastAccessed: new Date('2024-01-24'),
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-20'),
    },
  ]);

  const currentUser = users[0]; // Assume first user is current user

  const currentFolder = folders.find(f => f.id === currentFolderId);
  
  // Filter files based on current folder and search
  const filteredFiles = useMemo(() => {
    let filtered = files.filter(file => file.folderId === currentFolderId);

    // Apply tab filter
    if (activeTab !== 'all') {
      switch (activeTab) {
        case 'shared':
          filtered = filtered.filter(file => file.sharedWith.length > 1);
          break;
        case 'starred':
          filtered = filtered.filter(file => file.isStarred);
          break;
        case 'recent':
          filtered = filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 10);
          break;
      }
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(file =>
        file.name.toLowerCase().includes(query) ||
        file.description?.toLowerCase().includes(query) ||
        file.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    return filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [files, currentFolderId, activeTab, searchQuery]);

  const filteredFolders = folders.filter(folder => folder.parentId === currentFolderId);

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('spreadsheet') || type.includes('excel')) return '📊';
    if (type.includes('document') || type.includes('word')) return '📝';
    if (type.includes('image')) return '🖼️';
    if (type.includes('video')) return '🎥';
    if (type.includes('audio')) return '🎵';
    return '📁';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleUpload = async () => {
    if (uploadFiles.length === 0) return;

    // Simulate upload progress
    for (const file of uploadFiles) {
      const fileId = Date.now().toString() + Math.random().toString();
      
      // Simulate progress
      for (let progress = 0; progress <= 100; progress += 10) {
        setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const newFile: SharedFile = {
        id: fileId,
        name: file.name.toLowerCase().replace(/\s+/g, '_'),
        originalName: file.name,
        type: file.type,
        size: file.size,
        folderId: currentFolderId || undefined,
        uploadedBy: currentUser.id,
        sharedWith: [currentUser.id],
        clientId: uploadClientId || undefined,
        companyId: uploadCompanyId || undefined,
        permissions: {
          canView: true,
          canDownload: true,
          canEdit: false,
          canShare: true,
        },
        isPublic: false,
        version: 1,
        versions: [
          {
            id: 'v1',
            version: 1,
            uploadedBy: currentUser.id,
            uploadedAt: new Date(),
            size: file.size,
          },
        ],
        tags: uploadTags,
        description: uploadDescription,
        isStarred: false,
        downloadCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setFiles(prev => [...prev, newFile]);
    }

    // Reset form
    setUploadFiles([]);
    setUploadDescription('');
    setUploadTags([]);
    setUploadClientId('');
    setUploadCompanyId('');
    setUploadProgress({});
    setShowUploadModal(false);
  };

  const handleShare = () => {
    if (!selectedFile) return;

    const updatedFile: SharedFile = {
      ...selectedFile,
      sharedWith: [...new Set([...selectedFile.sharedWith, ...shareWith])],
      permissions: sharePermissions,
      expiresAt: shareExpiry || undefined,
      updatedAt: new Date(),
    };

    setFiles(prev => prev.map(f => f.id === selectedFile.id ? updatedFile : f));
    setShowShareModal(false);
    setSelectedFile(null);
    setShareWith([]);
  };

  const createFolder = () => {
    if (!newFolderName.trim()) return;

    const newFolder: FileFolder = {
      id: newFolderName.toLowerCase().replace(/\s+/g, '-'),
      name: newFolderName,
      parentId: currentFolderId || undefined,
      createdBy: currentUser.id,
      sharedWith: [currentUser.id],
      isPublic: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setFolders(prev => [...prev, newFolder]);
    setNewFolderName('');
    setShowFolderModal(false);
  };

  const toggleStar = (fileId: string) => {
    setFiles(prev => prev.map(file =>
      file.id === fileId ? { ...file, isStarred: !file.isStarred } : file
    ));
  };

  const deleteFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    setSelectedFiles(prev => prev.filter(id => id !== fileId));
  };

  const getUserById = (userId: string) => users.find(u => u.id === userId);
  const getClientById = (clientId: string) => clients.find(c => c.id === clientId);
  const getCompanyById = (companyId: string) => companies.find(c => c.id === companyId);

  return (
    <Card withBorder className={className}>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Text fw={600} size="lg">File Sharing</Text>
            <Text size="sm" c="dimmed">
              Share files securely with team members and clients
            </Text>
          </div>
          <Group>
            <Button
              variant="light"
              leftSection={<IconFolderPlus size={16} />}
              onClick={() => setShowFolderModal(true)}
            >
              New Folder
            </Button>
            <Button
              leftSection={<IconUpload size={16} />}
              onClick={() => setShowUploadModal(true)}
            >
              Upload Files
            </Button>
          </Group>
        </Group>

        {/* Navigation and Search */}
        <Group>
          <TextInput
            placeholder="Search files..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            style={{ flex: 1 }}
          />
          {selectedFiles.length > 0 && (
            <Group>
              <Text size="sm" c="dimmed">
                {selectedFiles.length} selected
              </Text>
              <Button
                variant="light"
                size="xs"
                leftSection={<IconShare size={14} />}
                onClick={() => {
                  setSelectedFile(files.find(f => f.id === selectedFiles[0]) || null);
                  setShowShareModal(true);
                }}
              >
                Share
              </Button>
              <ActionIcon
                variant="light"
                color="red"
                size="sm"
                onClick={() => {
                  selectedFiles.forEach(deleteFile);
                  setSelectedFiles([]);
                }}
              >
                <IconTrash size={14} />
              </ActionIcon>
            </Group>
          )}
        </Group>

        {/* Breadcrumb */}
        {currentFolder && (
          <Group gap="xs">
            <UnstyledButton
              onClick={() => setCurrentFolderId(null)}
              style={{ color: 'var(--mantine-color-blue-6)' }}
            >
              <Text size="sm">Home</Text>
            </UnstyledButton>
            <Text size="sm" c="dimmed">/</Text>
            <Text size="sm" fw={500}>{currentFolder.name}</Text>
          </Group>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Tab value="all">All Files</Tabs.Tab>
            <Tabs.Tab value="shared">Shared</Tabs.Tab>
            <Tabs.Tab value="starred">Starred</Tabs.Tab>
            <Tabs.Tab value="recent">Recent</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        {/* Files and Folders Grid */}
        <ScrollArea h={500}>
          <Grid>
            {/* Folders */}
            {filteredFolders.map((folder) => (
              <Grid.Col key={folder.id} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                <UnstyledButton
                  onClick={() => setCurrentFolderId(folder.id)}
                  w="100%"
                >
                  <Paper p="md" withBorder h="100%">
                    <Stack align="center" gap="sm">
                      <IconFolder size={48} color="var(--mantine-color-blue-6)" />
                      <Text size="sm" fw={500} ta="center">
                        {folder.name}
                      </Text>
                      <Group gap="xs">
                        <Badge size="xs" variant="light">
                          {files.filter(f => f.folderId === folder.id).length} files
                        </Badge>
                        {folder.isPublic && (
                          <Badge size="xs" color="green" variant="light">
                            Public
                          </Badge>
                        )}
                      </Group>
                    </Stack>
                  </Paper>
                </UnstyledButton>
              </Grid.Col>
            ))}

            {/* Files */}
            {filteredFiles.map((file) => {
              const uploader = getUserById(file.uploadedBy);
              const client = file.clientId ? getClientById(file.clientId) : null;
              const company = file.companyId ? getCompanyById(file.companyId) : null;

              return (
                <Grid.Col key={file.id} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                  <Paper p="md" withBorder h="100%">
                    <Stack gap="sm" h="100%">
                      <Group justify="space-between" align="flex-start">
                        <Checkbox
                          checked={selectedFiles.includes(file.id)}
                          onChange={(e) => {
                            if (e.currentTarget.checked) {
                              setSelectedFiles(prev => [...prev, file.id]);
                            } else {
                              setSelectedFiles(prev => prev.filter(id => id !== file.id));
                            }
                          }}
                        />
                        <Menu shadow="md" width={200}>
                          <Menu.Target>
                            <ActionIcon variant="subtle" size="sm">
                              <IconDots size={14} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item leftSection={<IconEye size={14} />}>
                              Preview
                            </Menu.Item>
                            <Menu.Item leftSection={<IconDownload size={14} />}>
                              Download
                            </Menu.Item>
                            <Menu.Item
                              leftSection={<IconShare size={14} />}
                              onClick={() => {
                                setSelectedFile(file);
                                setShowShareModal(true);
                              }}
                            >
                              Share
                            </Menu.Item>
                            <Menu.Item
                              leftSection={file.isStarred ? <IconStarFilled size={14} /> : <IconStar size={14} />}
                              onClick={() => toggleStar(file.id)}
                            >
                              {file.isStarred ? 'Unstar' : 'Star'}
                            </Menu.Item>
                            <Menu.Divider />
                            <Menu.Item leftSection={<IconEdit size={14} />}>
                              Rename
                            </Menu.Item>
                            <Menu.Item leftSection={<IconHistory size={14} />}>
                              Version History
                            </Menu.Item>
                            <Menu.Item
                              leftSection={<IconTrash size={14} />}
                              color="red"
                              onClick={() => deleteFile(file.id)}
                            >
                              Delete
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Group>

                      <Stack align="center" gap="xs" style={{ flex: 1 }}>
                        <Text size={32}>{getFileIcon(file.type)}</Text>
                        <Text size="sm" fw={500} ta="center" lineClamp={2}>
                          {file.originalName}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {formatFileSize(file.size)}
                        </Text>
                      </Stack>

                      <Stack gap="xs">
                        {file.description && (
                          <Text size="xs" c="dimmed" lineClamp={2}>
                            {file.description}
                          </Text>
                        )}

                        <Group gap={4}>
                          {file.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} size="xs" variant="outline">
                              {tag}
                            </Badge>
                          ))}
                          {file.tags.length > 2 && (
                            <Text size="xs" c="dimmed">
                              +{file.tags.length - 2}
                            </Text>
                          )}
                        </Group>

                        <Group justify="space-between" align="center">
                          <Group gap={4}>
                            {uploader && (
                              <Avatar size="xs" color="blue">
                                {uploader.firstName[0]}
                              </Avatar>
                            )}
                            <Text size="xs" c="dimmed">
                              {formatDate(file.updatedAt)}
                            </Text>
                          </Group>
                          <Group gap={4}>
                            {file.isStarred && (
                              <IconStarFilled size={12} color="var(--mantine-color-yellow-6)" />
                            )}
                            {file.isPublic && (
                              <IconLink size={12} color="var(--mantine-color-green-6)" />
                            )}
                            {file.sharedWith.length > 1 && (
                              <IconUsers size={12} color="var(--mantine-color-blue-6)" />
                            )}
                            {file.version > 1 && (
                              <Badge size="xs" color="purple" variant="light">
                                v{file.version}
                              </Badge>
                            )}
                          </Group>
                        </Group>

                        {client && (
                          <Badge size="xs" variant="light">
                            {client.name}
                          </Badge>
                        )}
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid.Col>
              );
            })}
          </Grid>

          {filteredFiles.length === 0 && filteredFolders.length === 0 && (
            <Paper p="xl" bg="gray.0">
              <Stack align="center" gap="md">
                <IconFile size={48} color="var(--mantine-color-gray-4)" />
                <div style={{ textAlign: 'center' }}>
                  <Text fw={500} mb={4}>No files found</Text>
                  <Text size="sm" c="dimmed">
                    Upload files or adjust your search criteria
                  </Text>
                </div>
              </Stack>
            </Paper>
          )}
        </ScrollArea>

        {/* Upload Modal */}
        <Modal
          opened={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          title="Upload Files"
          size="lg"
        >
          <Stack gap="md">
            <FileInput
              label="Select Files"
              placeholder="Choose files to upload"
              multiple
              value={uploadFiles}
              onChange={setUploadFiles}
              accept="*/*"
            />

            {Object.keys(uploadProgress).length > 0 && (
              <Stack gap="xs">
                {Object.entries(uploadProgress).map(([fileName, progress]) => (
                  <div key={fileName}>
                    <Group justify="space-between" mb={4}>
                      <Text size="sm">{fileName}</Text>
                      <Text size="sm" c="dimmed">{progress}%</Text>
                    </Group>
                    <Progress value={progress} size="sm" />
                  </div>
                ))}
              </Stack>
            )}

            <Textarea
              label="Description"
              placeholder="Optional description for the files"
              value={uploadDescription}
              onChange={(e) => setUploadDescription(e.currentTarget.value)}
              minRows={2}
            />

            <MultiSelect
              label="Tags"
              placeholder="Add tags for better organization"
              data={[
                'template', 'report', 'tax', 'payroll', 'client-docs',
                'internal', 'draft', 'final', 'urgent', 'archived'
              ]}
              value={uploadTags}
              onChange={setUploadTags}
              searchable
              creatable
              getCreateLabel={(query) => `+ Create ${query}`}
            />

            <Group grow>
              <Select
                label="Client"
                placeholder="Associate with client"
                data={clients.map(client => ({
                  value: client.id,
                  label: client.name,
                }))}
                value={uploadClientId}
                onChange={(value) => setUploadClientId(value || '')}
                searchable
                clearable
              />
              <Select
                label="Company"
                placeholder="Associate with company"
                data={companies
                  .filter(company => !uploadClientId || company.clientId === uploadClientId)
                  .map(company => ({
                    value: company.id,
                    label: company.name,
                  }))}
                value={uploadCompanyId}
                onChange={(value) => setUploadCompanyId(value || '')}
                searchable
                clearable
                disabled={!uploadClientId}
              />
            </Group>

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowUploadModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={uploadFiles.length === 0}
                loading={Object.keys(uploadProgress).length > 0}
              >
                Upload Files
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Share Modal */}
        <Modal
          opened={showShareModal}
          onClose={() => setShowShareModal(false)}
          title="Share File"
          size="md"
        >
          {selectedFile && (
            <Stack gap="md">
              <Group>
                <Text size={24}>{getFileIcon(selectedFile.type)}</Text>
                <div>
                  <Text fw={500}>{selectedFile.originalName}</Text>
                  <Text size="sm" c="dimmed">
                    {formatFileSize(selectedFile.size)}
                  </Text>
                </div>
              </Group>

              <MultiSelect
                label="Share with"
                placeholder="Select users to share with"
                data={[
                  ...users.map(user => ({
                    value: user.id,
                    label: `${user.firstName} ${user.lastName} (${user.role})`,
                    group: 'Team Members',
                  })),
                  ...clients.map(client => ({
                    value: client.id,
                    label: client.name,
                    group: 'Clients',
                  })),
                ]}
                value={shareWith}
                onChange={setShareWith}
                searchable
              />

              <Stack gap="xs">
                <Text size="sm" fw={500}>Permissions</Text>
                <Checkbox
                  label="Can view"
                  checked={sharePermissions.canView}
                  onChange={(e) => setSharePermissions(prev => ({
                    ...prev,
                    canView: e.currentTarget.checked
                  }))}
                />
                <Checkbox
                  label="Can download"
                  checked={sharePermissions.canDownload}
                  onChange={(e) => setSharePermissions(prev => ({
                    ...prev,
                    canDownload: e.currentTarget.checked
                  }))}
                />
                <Checkbox
                  label="Can edit"
                  checked={sharePermissions.canEdit}
                  onChange={(e) => setSharePermissions(prev => ({
                    ...prev,
                    canEdit: e.currentTarget.checked
                  }))}
                />
                <Checkbox
                  label="Can share with others"
                  checked={sharePermissions.canShare}
                  onChange={(e) => setSharePermissions(prev => ({
                    ...prev,
                    canShare: e.currentTarget.checked
                  }))}
                />
              </Stack>

              <Group justify="flex-end" mt="md">
                <Button
                  variant="light"
                  onClick={() => setShowShareModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleShare}
                  disabled={shareWith.length === 0}
                >
                  Share File
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>

        {/* New Folder Modal */}
        <Modal
          opened={showFolderModal}
          onClose={() => setShowFolderModal(false)}
          title="Create New Folder"
          size="sm"
        >
          <Stack gap="md">
            <TextInput
              label="Folder Name"
              placeholder="Enter folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.currentTarget.value)}
              required
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowFolderModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={createFolder}
                disabled={!newFolderName.trim()}
              >
                Create Folder
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Card>
  );
}
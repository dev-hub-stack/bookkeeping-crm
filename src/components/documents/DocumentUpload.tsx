'use client';

import { useState, useCallback } from 'react';
import {
  Modal,
  Stack,
  Text,
  Group,
  Button,
  Select,
  MultiSelect,
  Textarea,
  Card,
  Badge,
  Progress,
  Alert,
  Box,
  ActionIcon,
  Divider,
} from '@mantine/core';
import { Dropzone, FileWithPath } from '@mantine/dropzone';
import { useForm } from '@mantine/form';
import {
  IconUpload,
  IconX,
  IconFileText,
  IconAlertCircle,
  IconCheck,
  IconFile,
  IconFileSpreadsheet,
  IconPhoto,
} from '@tabler/icons-react';
import { Document } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface DocumentUploadProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (documents: Document[]) => void;
  clientId?: string;
  companyId?: string;
  taskId?: string;
}

interface UploadFormData {
  category: Document['category'];
  tags: string[];
  notes: string;
}

const categoryOptions = [
  { value: 'tax_documents', label: 'Tax Documents' },
  { value: 'financial_statements', label: 'Financial Statements' },
  { value: 'bank_statements', label: 'Bank Statements' },
  { value: 'receipts', label: 'Receipts' },
  { value: 'contracts', label: 'Contracts' },
  { value: 'other', label: 'Other' },
];

const availableTags = [
  'urgent', 'reviewed', 'quarterly', 'annual', 'monthly', 'client-provided',
  'internal', 'draft', 'final', 'signed', 'pending-signature'
];

const acceptedFileTypes = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/msword': ['.doc'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'text/csv': ['.csv'],
};

interface FileUploadItem {
  file: FileWithPath;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export function DocumentUpload({ 
  opened, 
  onClose, 
  onSuccess, 
  clientId, 
  companyId, 
  taskId 
}: DocumentUploadProps) {
  const [files, setFiles] = useState<FileUploadItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<UploadFormData>({
    initialValues: {
      category: 'other',
      tags: [],
      notes: '',
    },
    validate: {
      category: (value) => (!value ? 'Category is required' : null),
    },
  });

  const handleDrop = useCallback((acceptedFiles: FileWithPath[]) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      progress: 0,
      status: 'pending' as const,
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleReject = useCallback((rejectedFiles: any[]) => {
    const reasons = rejectedFiles.map(rejection => 
      rejection.errors.map((error: any) => error.message).join(', ')
    );
    setError(`Some files were rejected: ${reasons.join('; ')}`);
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <IconFileText size={20} color="red" />;
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return <IconFileSpreadsheet size={20} color="green" />;
    if (mimeType.includes('image')) return <IconPhoto size={20} color="blue" />;
    return <IconFile size={20} />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const simulateUpload = (fileItem: FileUploadItem, index: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Simulate occasional upload failures
          if (Math.random() < 0.1) {
            setFiles(prev => prev.map((item, i) => 
              i === index ? { ...item, status: 'error', error: 'Upload failed' } : item
            ));
            reject(new Error('Upload failed'));
          } else {
            setFiles(prev => prev.map((item, i) => 
              i === index ? { ...item, progress: 100, status: 'completed' } : item
            ));
            resolve();
          }
        } else {
          setFiles(prev => prev.map((item, i) => 
            i === index ? { ...item, progress, status: 'uploading' } : item
          ));
        }
      }, 200);
    });
  };

  const handleUpload = async (values: UploadFormData) => {
    if (files.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Start uploads for all files
      const uploadPromises = files.map((fileItem, index) => 
        simulateUpload(fileItem, index)
      );

      await Promise.allSettled(uploadPromises);

      // Create document records for successfully uploaded files
      const successfulFiles = files.filter(item => item.status === 'completed');
      const documentPromises = successfulFiles.map(fileItem => 
        MockAPI.uploadDocument({
          name: fileItem.file.name.replace(/\.[^/.]+$/, '').toLowerCase().replace(/\s+/g, '_'),
          originalName: fileItem.file.name,
          mimeType: fileItem.file.type,
          size: fileItem.file.size,
          category: values.category,
          tags: values.tags,
          notes: values.notes,
          clientId,
          companyId,
          taskId,
        })
      );

      const uploadedDocuments = await Promise.all(documentPromises);
      
      if (uploadedDocuments.length > 0) {
        onSuccess(uploadedDocuments);
        handleClose();
      } else {
        setError('No files were successfully uploaded');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setFiles([]);
    setError(null);
    form.reset();
    onClose();
  };

  const allFilesCompleted = files.length > 0 && files.every(f => f.status === 'completed');
  const hasErrors = files.some(f => f.status === 'error');

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Upload Documents"
      size="lg"
    >
      <form onSubmit={form.onSubmit(handleUpload)}>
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

          {/* File Drop Zone */}
          <Dropzone
            onDrop={handleDrop}
            onReject={handleReject}
            maxSize={10 * 1024 ** 2} // 10MB
            accept={acceptedFileTypes}
            disabled={uploading}
          >
            <Group justify="center" gap="xl" mih={220} style={{ pointerEvents: 'none' }}>
              <Dropzone.Accept>
                <IconUpload size={52} color="var(--mantine-color-blue-6)" />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <IconX size={52} color="var(--mantine-color-red-6)" />
              </Dropzone.Reject>
              <Dropzone.Idle>
                <IconUpload size={52} color="var(--mantine-color-dimmed)" />
              </Dropzone.Idle>

              <div>
                <Text size="xl" inline>
                  Drag files here or click to select files
                </Text>
                <Text size="sm" c="dimmed" inline mt={7}>
                  Attach PDF, Word, Excel, or image files. Each file should not exceed 10MB.
                </Text>
              </div>
            </Group>
          </Dropzone>

          {/* File List */}
          {files.length > 0 && (
            <Card withBorder p="md">
              <Text size="sm" fw={500} mb="md">
                Selected Files ({files.length})
              </Text>
              <Stack gap="sm">
                {files.map((fileItem, index) => (
                  <Card key={index} withBorder p="sm">
                    <Group justify="space-between">
                      <Group gap="sm">
                        {getFileIcon(fileItem.file.type)}
                        <Box style={{ flex: 1 }}>
                          <Text size="sm" fw={500}>
                            {fileItem.file.name}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {formatFileSize(fileItem.file.size)} • {fileItem.file.type}
                          </Text>
                          
                          {fileItem.status === 'uploading' && (
                            <Progress 
                              value={fileItem.progress} 
                              size="xs" 
                              mt={4}
                              animated
                            />
                          )}
                          
                          {fileItem.status === 'completed' && (
                            <Badge size="xs" color="green" mt={4}>
                              <IconCheck size={10} /> Uploaded
                            </Badge>
                          )}
                          
                          {fileItem.status === 'error' && (
                            <Badge size="xs" color="red" mt={4}>
                              {fileItem.error || 'Upload failed'}
                            </Badge>
                          )}
                        </Box>
                      </Group>
                      
                      {!uploading && (
                        <ActionIcon
                          variant="light"
                          color="red"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          <IconX size={14} />
                        </ActionIcon>
                      )}
                    </Group>
                  </Card>
                ))}
              </Stack>
            </Card>
          )}

          <Divider />

          {/* Document Metadata */}
          <Select
            label="Category"
            placeholder="Select document category"
            data={categoryOptions}
            required
            {...form.getInputProps('category')}
          />

          <MultiSelect
            label="Tags"
            placeholder="Add tags to help organize this document"
            data={availableTags}
            searchable
            creatable
            getCreateLabel={(query) => `+ Create "${query}"`}
            onCreate={(query) => {
              const item = { value: query, label: query };
              return item;
            }}
            {...form.getInputProps('tags')}
          />

          <Textarea
            label="Notes"
            placeholder="Add any additional notes about these documents..."
            rows={3}
            {...form.getInputProps('notes')}
          />

          <Group justify="flex-end" gap="sm" mt="md">
            <Button
              variant="light"
              onClick={handleClose}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={uploading}
              disabled={files.length === 0}
              leftSection={<IconUpload size={16} />}
            >
              {uploading ? 'Uploading...' : 'Upload Documents'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
'use client';

import { useState, useRef } from 'react';
import { 
  Card, 
  Text, 
  Button, 
  Group, 
  Stack, 
  ActionIcon,
  Modal,
  TextInput,
  Select,
  FileInput,
  Image,
  Badge,
  Progress
} from '@mantine/core';
import { 
  IconCamera, 
  IconUpload, 
  IconFile,
  IconX,
  IconCheck,
  IconEye,
  IconShare
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { Dropzone, IMAGE_MIME_TYPE, PDF_MIME_TYPE } from '@mantine/dropzone';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: Date;
  category: string;
  clientId?: string;
  preview?: string;
}

interface MobileDocumentCaptureProps {
  onDocumentUpload?: (document: Document) => void;
}

export function MobileDocumentCapture({ onDocumentUpload }: MobileDocumentCaptureProps) {
  const [uploadModalOpened, { open: openUploadModal, close: closeUploadModal }] = useDisclosure();
  const [previewModalOpened, { open: openPreviewModal, close: closePreviewModal }] = useDisclosure();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [documentMeta, setDocumentMeta] = useState({
    category: '',
    clientId: '',
    description: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const documentCategories = [
    { value: 'receipts', label: 'Receipts' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'bank_statements', label: 'Bank Statements' },
    { value: 'tax_documents', label: 'Tax Documents' },
    { value: 'contracts', label: 'Contracts' },
    { value: 'other', label: 'Other' }
  ];

  const clients = [
    { value: 'client1', label: 'ABC Corp' },
    { value: 'client2', label: 'XYZ LLC' },
    { value: 'client3', label: 'Smith & Associates' }
  ];

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    openUploadModal();
  };

  const handleCameraCapture = () => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Simulate upload delay
    setTimeout(() => {
      const newDocument: Document = {
        id: Date.now().toString(),
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size,
        uploadDate: new Date(),
        category: documentMeta.category,
        clientId: documentMeta.clientId,
        preview: selectedFile.type.startsWith('image/') ? URL.createObjectURL(selectedFile) : undefined
      };

      onDocumentUpload?.(newDocument);
      setIsUploading(false);
      setUploadProgress(0);
      closeUploadModal();
      setSelectedFile(null);
      setDocumentMeta({ category: '', clientId: '', description: '' });
    }, 2000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const recentDocuments: Document[] = [
    {
      id: '1',
      name: 'Receipt_2024_001.jpg',
      type: 'image/jpeg',
      size: 245760,
      uploadDate: new Date(),
      category: 'receipts',
      clientId: 'client1',
      preview: '/api/placeholder/150/100'
    },
    {
      id: '2',
      name: 'Invoice_ABC_Corp.pdf',
      type: 'application/pdf',
      size: 512000,
      uploadDate: new Date(Date.now() - 86400000),
      category: 'invoices',
      clientId: 'client1'
    }
  ];

  return (
    <>
      <div className="space-y-4">
        {/* Quick Capture Actions */}
        <Card padding="lg" className="bg-gradient-to-br from-green-50 to-emerald-100">
          <Stack gap="md" align="center">
            <div className="text-center">
              <Text size="lg" fw={600}>Document Capture</Text>
              <Text size="sm" c="dimmed">Quickly capture and organize documents</Text>
            </div>

            <Group gap="md">
              <Button
                leftSection={<IconCamera size={18} />}
                onClick={handleCameraCapture}
                size="sm"
                variant="filled"
              >
                Take Photo
              </Button>
              
              <Button
                leftSection={<IconUpload size={18} />}
                onClick={() => fileInputRef.current?.click()}
                size="sm"
                variant="light"
              >
                Upload File
              </Button>
            </Group>
          </Stack>
        </Card>        
{/* Recent Documents */}
        <Card padding="md">
          <Stack gap="sm">
            <Text size="sm" fw={500}>Recent Documents</Text>
            
            <div className="space-y-2">
              {recentDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                  <div className="flex-shrink-0">
                    {doc.preview ? (
                      <Image
                        src={doc.preview}
                        alt={doc.name}
                        width={40}
                        height={40}
                        className="rounded object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center">
                        <IconFile size={20} className="text-blue-600" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <Text size="xs" fw={500} className="truncate">
                      {doc.name}
                    </Text>
                    <Group gap="xs">
                      <Badge size="xs" variant="light">
                        {doc.category}
                      </Badge>
                      <Text size="xs" c="dimmed">
                        {formatFileSize(doc.size)}
                      </Text>
                    </Group>
                  </div>
                  
                  <Group gap="xs">
                    <ActionIcon 
                      size="sm" 
                      variant="subtle"
                      onClick={() => {
                        setPreviewDocument(doc);
                        openPreviewModal();
                      }}
                    >
                      <IconEye size={14} />
                    </ActionIcon>
                    <ActionIcon size="sm" variant="subtle">
                      <IconShare size={14} />
                    </ActionIcon>
                  </Group>
                </div>
              ))}
            </div>
          </Stack>
        </Card>

        {/* Category Quick Access */}
        <Card padding="md">
          <Stack gap="sm">
            <Text size="sm" fw={500}>Quick Categories</Text>
            <div className="grid grid-cols-2 gap-2">
              {documentCategories.slice(0, 4).map((category) => (
                <Button
                  key={category.value}
                  variant="light"
                  size="xs"
                  className="h-auto p-3"
                  onClick={() => {
                    setDocumentMeta({ ...documentMeta, category: category.value });
                    fileInputRef.current?.click();
                  }}
                >
                  <Text size="xs" className="text-center">
                    {category.label}
                  </Text>
                </Button>
              ))}
            </div>
          </Stack>
        </Card>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelect(file);
        }}
        style={{ display: 'none' }}
      />
      
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelect(file);
        }}
        style={{ display: 'none' }}
      />

      {/* Upload Modal */}
      <Modal
        opened={uploadModalOpened}
        onClose={closeUploadModal}
        title="Upload Document"
        size="sm"
        centered
      >
        <Stack gap="md">
          {selectedFile && (
            <div className="p-3 bg-gray-50 rounded">
              <Group gap="sm">
                <IconFile size={20} />
                <div className="flex-1">
                  <Text size="sm" fw={500}>{selectedFile.name}</Text>
                  <Text size="xs" c="dimmed">{formatFileSize(selectedFile.size)}</Text>
                </div>
              </Group>
            </div>
          )}

          {isUploading && (
            <div>
              <Text size="sm" mb="xs">Uploading...</Text>
              <Progress value={uploadProgress} size="sm" />
            </div>
          )}

          <Select
            label="Category"
            placeholder="Select category"
            value={documentMeta.category}
            onChange={(value) => setDocumentMeta({ ...documentMeta, category: value || '' })}
            data={documentCategories}
            required
          />

          <Select
            label="Client"
            placeholder="Select client"
            value={documentMeta.clientId}
            onChange={(value) => setDocumentMeta({ ...documentMeta, clientId: value || '' })}
            data={clients}
          />

          <TextInput
            label="Description (Optional)"
            placeholder="Add a description"
            value={documentMeta.description}
            onChange={(e) => setDocumentMeta({ ...documentMeta, description: e.target.value })}
          />

          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" onClick={closeUploadModal} disabled={isUploading}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload}
              disabled={!documentMeta.category || isUploading}
              leftSection={<IconUpload size={16} />}
            >
              Upload
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Preview Modal */}
      <Modal
        opened={previewModalOpened}
        onClose={closePreviewModal}
        title="Document Preview"
        size="lg"
        centered
      >
        {previewDocument && (
          <Stack gap="md">
            <div>
              <Text size="lg" fw={500}>{previewDocument.name}</Text>
              <Group gap="xs" mt="xs">
                <Badge variant="light">{previewDocument.category}</Badge>
                <Text size="sm" c="dimmed">
                  {previewDocument.uploadDate.toLocaleDateString()}
                </Text>
              </Group>
            </div>

            {previewDocument.preview && (
              <Image
                src={previewDocument.preview}
                alt={previewDocument.name}
                className="max-h-96 object-contain"
              />
            )}

            <Group justify="flex-end" gap="sm">
              <Button variant="subtle" onClick={closePreviewModal}>
                Close
              </Button>
              <Button leftSection={<IconShare size={16} />}>
                Share
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
}
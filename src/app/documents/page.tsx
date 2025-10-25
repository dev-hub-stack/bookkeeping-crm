'use client';

import { useState } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { 
  DocumentList, 
  DocumentUpload, 
  DocumentViewer, 
  DocumentEditForm 
} from '@/components/documents';
import { MobileDocumentCapture } from '@/components/mobile';
import { Document } from '@/lib/sample-data/types';
import { notifications } from '@mantine/notifications';

export default function DocumentsPage() {
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [uploadOpened, setUploadOpened] = useState(false);
  const [viewerOpened, setViewerOpened] = useState(false);
  const [editOpened, setEditOpened] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleDocumentSelect = (document: Document) => {
    setSelectedDocument(document);
    setViewerOpened(true);
  };

  const handleUploadSuccess = (documents: Document[]) => {
    notifications.show({
      title: 'Success',
      message: `${documents.length} document${documents.length === 1 ? '' : 's'} uploaded successfully`,
      color: 'green',
    });
  };

  const handleEditDocument = (document: Document) => {
    setEditingDocument(document);
    setEditOpened(true);
    setViewerOpened(false);
  };

  const handleEditSuccess = (document: Document) => {
    notifications.show({
      title: 'Success',
      message: 'Document updated successfully',
      color: 'green',
    });
    
    // Update the selected document if it's the same one being edited
    if (selectedDocument?.id === document.id) {
      setSelectedDocument(document);
    }
  };

  const handleStatusUpdate = (document: Document, status: Document['status']) => {
    notifications.show({
      title: 'Status Updated',
      message: `Document ${status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'updated'} successfully`,
      color: status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'blue',
    });
    
    setViewerOpened(false);
  };

  const handleDeleteDocument = (document: Document) => {
    notifications.show({
      title: 'Document Deleted',
      message: `"${document.originalName}" has been deleted`,
      color: 'red',
    });
  };

  return (
    <ProtectedRoute>
      <AppLayout title="Documents">
        {isMobile ? (
          <MobileDocumentCapture />
        ) : (
          <>
            <DocumentList
              onDocumentSelect={handleDocumentSelect}
              onUploadDocument={() => setUploadOpened(true)}
              onEditDocument={handleEditDocument}
              onDeleteDocument={handleDeleteDocument}
            />

            {/* Document Upload Modal */}
            <DocumentUpload
              opened={uploadOpened}
              onClose={() => setUploadOpened(false)}
              onSuccess={handleUploadSuccess}
            />

            {/* Document Viewer Modal */}
            <DocumentViewer
              document={selectedDocument}
              opened={viewerOpened}
              onClose={() => setViewerOpened(false)}
              onEdit={handleEditDocument}
              onStatusUpdate={handleStatusUpdate}
            />

            {/* Document Edit Modal */}
            <DocumentEditForm
              opened={editOpened}
              onClose={() => setEditOpened(false)}
              onSuccess={handleEditSuccess}
              document={editingDocument}
            />
          </>
        )}
      </AppLayout>
    </ProtectedRoute>
  );
}
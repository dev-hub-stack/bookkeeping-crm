'use client';

import React, { useState } from 'react';
import {
  Modal,
  TextInput,
  Select,
  MultiSelect,
  Textarea,
  Button,
  Group,
  Stack,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { Document } from '@/lib/sample-data/types';

interface DocumentEditFormProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (document: Document) => void;
  document: Document | null;
}

interface DocumentFormData {
  originalName: string;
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
  'internal', 'draft', 'final', 'signed', 'pending-signature', 'archived'
];

export function DocumentEditForm({ opened, onClose, onSuccess, document }: DocumentEditFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<DocumentFormData>({
    initialValues: {
      originalName: document?.originalName || '',
      category: document?.category || 'other',
      tags: document?.tags || [],
      notes: document?.notes || '',
    },
    validate: {
      originalName: (value) => (!value.trim() ? 'Document name is required' : null),
      category: (value) => (!value ? 'Category is required' : null),
    },
  });

  // Update form when document changes
  React.useEffect(() => {
    if (document) {
      form.setValues({
        originalName: document.originalName,
        category: document.category,
        tags: document.tags,
        notes: document.notes || '',
      });
    }
  }, [document]);

  const handleSubmit = async (values: DocumentFormData) => {
    if (!document) return;

    try {
      setLoading(true);
      setError(null);

      // Mock update - in real app, this would call an API
      const updatedDocument: Document = {
        ...document,
        originalName: values.originalName,
        category: values.category,
        tags: values.tags,
        notes: values.notes,
        updatedAt: new Date(),
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      onSuccess(updatedDocument);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update document');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setError(null);
    onClose();
  };

  if (!document) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Edit Document"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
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

          <TextInput
            label="Document Name"
            placeholder="Enter document name"
            required
            {...form.getInputProps('originalName')}
          />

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
            placeholder="Add any additional notes about this document..."
            rows={4}
            {...form.getInputProps('notes')}
          />

          <Group justify="flex-end" gap="sm" mt="md">
            <Button
              variant="light"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              leftSection={<IconCheck size={16} />}
            >
              Update Document
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
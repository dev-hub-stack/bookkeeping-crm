'use client';

import { useState } from 'react';
import {
  Modal,
  TextInput,
  Select,
  Button,
  Group,
  Stack,
  Alert,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { Company } from '@/lib/sample-data/types';

interface CompanyFormProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (company: Company) => void;
  clientId: string;
  company?: Company | null;
  title?: string;
}

interface CompanyFormData {
  name: string;
  industry: string;
  workDay: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  fiscalYearEnd: Date;
}

const industries = [
  'Technology',
  'Healthcare',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Real Estate',
  'Food Service',
  'Construction',
  'Education',
  'Finance',
  'Legal Services',
  'Marketing',
  'Transportation',
  'Entertainment',
  'Non-Profit',
  'Other',
];

const workDays = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
];

export function CompanyForm({ opened, onClose, onSuccess, clientId, company, title }: CompanyFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CompanyFormData>({
    initialValues: {
      name: company?.name || '',
      industry: company?.industry || '',
      workDay: company?.workDay || 'monday',
      fiscalYearEnd: company?.fiscalYearEnd || new Date(new Date().getFullYear(), 11, 31), // Default to Dec 31
    },
    validate: {
      name: (value) => (!value.trim() ? 'Company name is required' : null),
      industry: (value) => (!value ? 'Industry is required' : null),
      workDay: (value) => (!value ? 'Work day is required' : null),
      fiscalYearEnd: (value) => (!value ? 'Fiscal year end is required' : null),
    },
  });

  const handleSubmit = async (values: CompanyFormData) => {
    try {
      setLoading(true);
      setError(null);

      // Mock company creation/update
      const companyData: Company = {
        id: company?.id || `company-${Date.now()}`,
        clientId,
        ...values,
        createdAt: company?.createdAt || new Date(),
        updatedAt: new Date(),
      };

      onSuccess(companyData);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save company');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setError(null);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={title || (company ? 'Edit Company' : 'Add New Company')}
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
            label="Company Name"
            placeholder="Enter company name"
            required
            {...form.getInputProps('name')}
          />

          <Select
            label="Industry"
            placeholder="Select industry"
            data={industries}
            required
            searchable
            {...form.getInputProps('industry')}
          />

          <Select
            label="Primary Work Day"
            placeholder="Select the main day for recurring tasks"
            data={workDays}
            required
            {...form.getInputProps('workDay')}
          />

          <DatePickerInput
            label="Fiscal Year End"
            placeholder="Select fiscal year end date"
            required
            {...form.getInputProps('fiscalYearEnd')}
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
              {company ? 'Update Company' : 'Add Company'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
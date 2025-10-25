'use client';

import { useState } from 'react';
import {
  Modal,
  TextInput,
  Switch,
  Button,
  Group,
  Stack,
  Text,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { Client } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface ClientFormProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (client: Client) => void;
  client?: Client | null;
  title?: string;
}

interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  portalAccess: boolean;
}

export function ClientForm({ opened, onClose, onSuccess, client, title }: ClientFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ClientFormData>({
    initialValues: {
      name: client?.name || '',
      email: client?.email || '',
      phone: client?.phone || '',
      portalAccess: client?.portalAccess || false,
    },
    validate: {
      name: (value) => (!value.trim() ? 'Name is required' : null),
      email: (value) => {
        if (!value.trim()) return 'Email is required';
        if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      phone: (value) => {
        if (!value.trim()) return 'Phone is required';
        if (!/^\(\d{3}\) \d{3}-\d{4}$/.test(value) && !/^\d{10}$/.test(value.replace(/\D/g, ''))) {
          return 'Invalid phone format';
        }
        return null;
      },
    },
  });

  const handleSubmit = async (values: ClientFormData) => {
    try {
      setLoading(true);
      setError(null);

      // Format phone number
      const phoneDigits = values.phone.replace(/\D/g, '');
      const formattedPhone = `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`;

      const clientData = {
        ...values,
        phone: formattedPhone,
      };

      let savedClient: Client;
      if (client) {
        // Update existing client (mock implementation)
        savedClient = { ...client, ...clientData, updatedAt: new Date() };
      } else {
        // Create new client
        savedClient = await MockAPI.createClient(clientData);
      }

      onSuccess(savedClient);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save client');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setError(null);
    onClose();
  };

  const formatPhoneInput = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={title || (client ? 'Edit Client' : 'Add New Client')}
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
            label="Full Name"
            placeholder="Enter client's full name"
            required
            {...form.getInputProps('name')}
          />

          <TextInput
            label="Email Address"
            placeholder="client@example.com"
            type="email"
            required
            {...form.getInputProps('email')}
          />

          <TextInput
            label="Phone Number"
            placeholder="(555) 123-4567"
            required
            {...form.getInputProps('phone')}
            onChange={(e) => {
              const formatted = formatPhoneInput(e.currentTarget.value);
              form.setFieldValue('phone', formatted);
            }}
          />

          <Switch
            label="Enable Client Portal Access"
            description="Allow client to access the client portal for document sharing and communication"
            {...form.getInputProps('portalAccess', { type: 'checkbox' })}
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
              {client ? 'Update Client' : 'Create Client'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
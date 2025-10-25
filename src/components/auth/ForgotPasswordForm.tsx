'use client';

import { useState } from 'react';
import {
  Paper,
  TextInput,
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Alert,
  Group,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconMail, IconArrowLeft, IconCheck } from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { ResetPasswordRequest } from '@/lib/auth/types';

interface ForgotPasswordFormProps {
  onBack: () => void;
  onResetTokenReceived: (email: string) => void;
}

export function ForgotPasswordForm({ onBack, onResetTokenReceived }: ForgotPasswordFormProps) {
  const { requestPasswordReset } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordRequest>({
    initialValues: {
      email: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
    },
  });

  const handleSubmit = async (values: ResetPasswordRequest) => {
    setLoading(true);
    setError(null);

    try {
      await requestPasswordReset(values);
      setSuccess(true);
      // In demo mode, automatically proceed to reset form
      setTimeout(() => {
        onResetTokenReceived(values.email);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 450, width: '100%' }}>
        <Stack align="center" gap="md">
          <IconCheck size={48} color="green" />
          <Title order={3} ta="center" c="green">
            Reset Email Sent
          </Title>
          <Text c="dimmed" size="sm" ta="center">
            We&apos;ve sent password reset instructions to your email address.
            Please check your inbox and follow the link to reset your password.
          </Text>
          <Text size="xs" c="dimmed" ta="center" mt="md">
            Demo mode: Automatically redirecting to reset form...
          </Text>
          <Button variant="light" onClick={onBack} leftSection={<IconArrowLeft size={16} />}>
            Back to Login
          </Button>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 450, width: '100%' }}>
      <Title order={3} ta="center" mb="md">
        Reset Password
      </Title>

      <Text c="dimmed" size="sm" ta="center" mb="xl">
        Enter your email address and we&apos;ll send you instructions to reset your password.
      </Text>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
          {error}
        </Alert>
      )}

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            required
            label="Email"
            placeholder="your@email.com"
            leftSection={<IconMail size={16} />}
            {...form.getInputProps('email')}
          />

          <Button
            type="submit"
            fullWidth
            loading={loading}
            size="md"
            mt="sm"
          >
            Send Reset Instructions
          </Button>
        </Stack>
      </form>

      <Group justify="center" mt="lg">
        <Anchor
          component="button"
          type="button"
          c="dimmed"
          onClick={onBack}
          size="sm"
        >
          <Group gap="xs">
            <IconArrowLeft size={14} />
            Back to Login
          </Group>
        </Anchor>
      </Group>
    </Paper>
  );
}
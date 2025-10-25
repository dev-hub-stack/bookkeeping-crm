'use client';

import { useState } from 'react';
import {
  Paper,
  PasswordInput,
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Alert,
  Group,
  Progress,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconLock, IconArrowLeft } from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { ResetPasswordConfirm } from '@/lib/auth/types';

interface ResetPasswordFormProps {
  email: string;
  onBack: () => void;
  onSuccess: () => void;
}

export function ResetPasswordForm({ email, onBack, onSuccess }: ResetPasswordFormProps) {
  const { confirmPasswordReset } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ResetPasswordConfirm & { confirmPassword: string }>({
    initialValues: {
      token: 'demo-reset-token', // In demo mode, use a fixed token
      newPassword: '',
      confirmPassword: '',
    },
    validate: {
      newPassword: (value) => {
        if (value.length < 8) return 'Password must be at least 8 characters';
        if (!/(?=.*[a-z])/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/(?=.*\d)/.test(value)) return 'Password must contain at least one number';
        return null;
      },
      confirmPassword: (value, values) =>
        value !== values.newPassword ? 'Passwords do not match' : null,
    },
  });

  const handleSubmit = async (values: ResetPasswordConfirm & { confirmPassword: string }) => {
    setLoading(true);
    setError(null);

    try {
      await confirmPasswordReset({
        token: values.token,
        newPassword: values.newPassword,
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/(?=.*[a-z])/.test(password)) strength += 25;
    if (/(?=.*[A-Z])/.test(password)) strength += 25;
    if (/(?=.*\d)/.test(password)) strength += 25;
    return strength;
  };

  const passwordStrength = getPasswordStrength(form.values.newPassword);
  const getStrengthColor = (strength: number) => {
    if (strength < 50) return 'red';
    if (strength < 75) return 'yellow';
    return 'green';
  };

  return (
    <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 450, width: '100%' }}>
      <Title order={3} ta="center" mb="md">
        Set New Password
      </Title>

      <Text c="dimmed" size="sm" ta="center" mb="xl">
        Create a new password for {email}
      </Text>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
          {error}
        </Alert>
      )}

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <div>
            <PasswordInput
              required
              label="New Password"
              placeholder="Enter new password"
              leftSection={<IconLock size={16} />}
              {...form.getInputProps('newPassword')}
            />
            {form.values.newPassword && (
              <div style={{ marginTop: 8 }}>
                <Group justify="space-between" mb={4}>
                  <Text size="xs" c="dimmed">Password strength</Text>
                  <Text size="xs" c="dimmed">
                    {passwordStrength < 50 ? 'Weak' : passwordStrength < 75 ? 'Fair' : 'Strong'}
                  </Text>
                </Group>
                <Progress
                  value={passwordStrength}
                  color={getStrengthColor(passwordStrength)}
                  size="sm"
                />
              </div>
            )}
          </div>

          <PasswordInput
            required
            label="Confirm Password"
            placeholder="Confirm new password"
            leftSection={<IconLock size={16} />}
            {...form.getInputProps('confirmPassword')}
          />

          <Button
            type="submit"
            fullWidth
            loading={loading}
            size="md"
            mt="sm"
            disabled={passwordStrength < 100}
          >
            Reset Password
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

      <Stack gap="xs" mt="md">
        <Text size="xs" c="dimmed">Password requirements:</Text>
        <Text size="xs" c={form.values.newPassword.length >= 8 ? 'green' : 'dimmed'}>
          • At least 8 characters
        </Text>
        <Text size="xs" c={/(?=.*[a-z])/.test(form.values.newPassword) ? 'green' : 'dimmed'}>
          • One lowercase letter
        </Text>
        <Text size="xs" c={/(?=.*[A-Z])/.test(form.values.newPassword) ? 'green' : 'dimmed'}>
          • One uppercase letter
        </Text>
        <Text size="xs" c={/(?=.*\d)/.test(form.values.newPassword) ? 'green' : 'dimmed'}>
          • One number
        </Text>
      </Stack>
    </Paper>
  );
}
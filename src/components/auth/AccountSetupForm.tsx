'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Alert,
  Group,
  Select,
  Progress,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconUser, IconLock, IconArrowLeft, IconMail } from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { AccountSetup, UserRole } from '@/lib/auth/types';

interface AccountSetupFormProps {
  onBack: () => void;
}

const roleOptions = [
  { value: 'firm_admin', label: 'Firm Administrator' },
  { value: 'manager', label: 'Manager' },
  { value: 'bookkeeper', label: 'Bookkeeper' },
];

export function AccountSetupForm({ onBack }: AccountSetupFormProps) {
  const { setupAccount } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<AccountSetup>({
    initialValues: {
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: '',
      role: 'bookkeeper' as UserRole,
    },
    validate: {
      firstName: (value) => (value.length < 2 ? 'First name must be at least 2 characters' : null),
      lastName: (value) => (value.length < 2 ? 'Last name must be at least 2 characters' : null),
      password: (value) => {
        if (value.length < 8) return 'Password must be at least 8 characters';
        if (!/(?=.*[a-z])/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/(?=.*\d)/.test(value)) return 'Password must contain at least one number';
        return null;
      },
      confirmPassword: (value, values) =>
        value !== values.password ? 'Passwords do not match' : null,
      role: (value) => (!value ? 'Please select a role' : null),
    },
  });

  const handleSubmit = async (values: AccountSetup) => {
    setLoading(true);
    setError(null);

    try {
      await setupAccount('demo-setup-token', values);
      // Redirect to dashboard after successful account setup
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set up account');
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

  const passwordStrength = getPasswordStrength(form.values.password);
  const getStrengthColor = (strength: number) => {
    if (strength < 50) return 'red';
    if (strength < 75) return 'yellow';
    return 'green';
  };

  const generatedEmail = form.values.firstName && form.values.lastName
    ? `${form.values.firstName.toLowerCase()}.${form.values.lastName.toLowerCase()}@bookkeepingfirm.com`
    : '';

  return (
    <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 450, width: '100%' }}>
      <Title order={3} ta="center" mb="md">
        Set Up Your Account
      </Title>

      <Text c="dimmed" size="sm" ta="center" mb="xl">
        Complete your account setup to get started with BookkeepingCRM
      </Text>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
          {error}
        </Alert>
      )}

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Group grow>
            <TextInput
              required
              label="First Name"
              placeholder="John"
              leftSection={<IconUser size={16} />}
              {...form.getInputProps('firstName')}
            />
            <TextInput
              required
              label="Last Name"
              placeholder="Doe"
              leftSection={<IconUser size={16} />}
              {...form.getInputProps('lastName')}
            />
          </Group>

          {generatedEmail && (
            <TextInput
              label="Email (Generated)"
              value={generatedEmail}
              leftSection={<IconMail size={16} />}
              disabled
              description="Your email will be automatically generated based on your name"
            />
          )}

          <Select
            required
            label="Role"
            placeholder="Select your role"
            data={roleOptions}
            {...form.getInputProps('role')}
            description="Choose the role that best describes your position"
          />

          <div>
            <PasswordInput
              required
              label="Password"
              placeholder="Create a strong password"
              leftSection={<IconLock size={16} />}
              {...form.getInputProps('password')}
            />
            {form.values.password && (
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
            placeholder="Confirm your password"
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
            Create Account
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
        <Text size="xs" c={form.values.password.length >= 8 ? 'green' : 'dimmed'}>
          • At least 8 characters
        </Text>
        <Text size="xs" c={/(?=.*[a-z])/.test(form.values.password) ? 'green' : 'dimmed'}>
          • One lowercase letter
        </Text>
        <Text size="xs" c={/(?=.*[A-Z])/.test(form.values.password) ? 'green' : 'dimmed'}>
          • One uppercase letter
        </Text>
        <Text size="xs" c={/(?=.*\d)/.test(form.values.password) ? 'green' : 'dimmed'}>
          • One number
        </Text>
      </Stack>
    </Paper>
  );
}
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
  Group,
  Alert,
  Divider,
  Badge,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAlertCircle, IconMail, IconLock, IconBuilding } from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { LoginCredentials } from '@/lib/auth/types';

interface LoginFormProps {
  onForgotPassword: () => void;
  onAccountSetup: () => void;
}

export function LoginForm({ onForgotPassword, onAccountSetup }: LoginFormProps) {
  const { login } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginCredentials>({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) => (value.length < 1 ? 'Password is required' : null),
    },
  });

  const handleSubmit = async (values: LoginCredentials) => {
    setLoading(true);
    setError(null);

    try {
      await login(values);
      // Redirect to dashboard after successful login
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { email: 'admin@bookkeepingfirm.com', password: 'admin123', role: 'Firm Admin' },
    { email: 'manager@bookkeepingfirm.com', password: 'manager123', role: 'Manager' },
    { email: 'bookkeeper@bookkeepingfirm.com', password: 'bookkeeper123', role: 'Bookkeeper' },
  ];

  const fillDemoAccount = (email: string, password: string) => {
    form.setValues({ email, password });
  };

  return (
    <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 450, width: '100%' }}>
      <Group justify="center" mb="md">
        <IconBuilding size={32} color="#1c7ed6" />
        <Title order={2} ta="center" c="blue.7">
          BookkeepingCRM
        </Title>
      </Group>

      <Text c="dimmed" size="sm" ta="center" mb="xl">
        Professional Edition - Sign in to your account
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

          <PasswordInput
            required
            label="Password"
            placeholder="Your password"
            leftSection={<IconLock size={16} />}
            {...form.getInputProps('password')}
          />

          <Button
            type="submit"
            fullWidth
            loading={loading}
            size="md"
            mt="sm"
          >
            Sign In
          </Button>
        </Stack>
      </form>

      <Group justify="space-between" mt="lg">
        <Anchor
          component="button"
          type="button"
          c="dimmed"
          onClick={onForgotPassword}
          size="sm"
        >
          Forgot password?
        </Anchor>
        <Anchor
          component="button"
          type="button"
          c="dimmed"
          onClick={onAccountSetup}
          size="sm"
        >
          Set up account
        </Anchor>
      </Group>

      <Divider label="Demo Accounts" labelPosition="center" my="lg" />

      <Stack gap="xs">
        <Text size="sm" c="dimmed" ta="center">
          Click to use demo credentials:
        </Text>
        {demoAccounts.map((account, index) => (
          <Button
            key={index}
            variant="light"
            size="sm"
            onClick={() => fillDemoAccount(account.email, account.password)}
            leftSection={<Badge size="xs" variant="dot">{account.role}</Badge>}
          >
            {account.email}
          </Button>
        ))}
      </Stack>
    </Paper>
  );
}
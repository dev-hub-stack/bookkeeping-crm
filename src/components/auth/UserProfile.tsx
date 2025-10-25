'use client';

import { useState } from 'react';
import {
  Paper,
  Button,
  Title,
  Text,
  Stack,
  Group,
  Avatar,
  Badge,
  Select,
  Switch,
  NumberInput,
  Divider,
  Alert,
  ActionIcon,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconMail, IconBuilding, IconSettings, IconCheck, IconEdit } from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { UserPreferences } from '@/lib/auth/types';

interface UserProfileProps {
  onClose?: () => void;
}

export function UserProfile({ onClose }: UserProfileProps) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<UserPreferences>({
    initialValues: user?.preferences || {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: {
        email: true,
        push: true,
        sms: false,
      },
      dashboard: {
        showUpcomingTasks: true,
        showRecentCommunications: true,
        maxTasksDisplay: 5,
      },
    },
  });

  if (!user) {
    return (
      <Paper radius="md" p="xl" withBorder shadow="md">
        <Text c="dimmed" ta="center">No user data available</Text>
      </Paper>
    );
  }

  const handleSubmit = async (values: UserPreferences) => {
    setLoading(true);
    try {
      // In a real app, this would call an API to update preferences
      console.log('Updating preferences:', values);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      setEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to update preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'firm_admin': return 'red';
      case 'manager': return 'blue';
      case 'bookkeeper': return 'green';
      case 'client_portal': return 'gray';
      default: return 'gray';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'firm_admin': return 'Firm Administrator';
      case 'manager': return 'Manager';
      case 'bookkeeper': return 'Bookkeeper';
      case 'client_portal': return 'Client Portal User';
      default: return role;
    }
  };

  return (
    <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 600, width: '100%' }}>
      <Group justify="space-between" mb="xl">
        <Title order={3}>User Profile & Preferences</Title>
        <ActionIcon
          variant="light"
          onClick={() => setEditing(!editing)}
          color={editing ? 'red' : 'blue'}
        >
          <IconEdit size={16} />
        </ActionIcon>
      </Group>

      {success && (
        <Alert icon={<IconCheck size={16} />} color="green" mb="md">
          Preferences updated successfully!
        </Alert>
      )}

      {/* User Information */}
      <Paper withBorder p="md" mb="xl">
        <Group mb="md">
          <Avatar size="lg" color="blue">
            {user.firstName[0]}{user.lastName[0]}
          </Avatar>
          <div>
            <Text size="lg" fw={600}>
              {user.firstName} {user.lastName}
            </Text>
            <Group gap="xs" mt="xs">
              <IconMail size={14} />
              <Text size="sm" c="dimmed">{user.email}</Text>
            </Group>
            <Group gap="xs" mt="xs">
              <IconBuilding size={14} />
              <Text size="sm" c="dimmed">Firm ID: {user.firmId}</Text>
            </Group>
          </div>
          <Badge color={getRoleBadgeColor(user.role)} variant="light" size="lg">
            {getRoleLabel(user.role)}
          </Badge>
        </Group>
      </Paper>

      {/* Preferences Form */}
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="lg">
          {/* Appearance Settings */}
          <div>
            <Group mb="md">
              <IconSettings size={20} />
              <Title order={4}>Appearance</Title>
            </Group>
            <Stack gap="md">
              <Select
                label="Theme"
                data={[
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                  { value: 'auto', label: 'Auto (System)' },
                ]}
                disabled={!editing}
                {...form.getInputProps('theme')}
              />
              <Group grow>
                <Select
                  label="Date Format"
                  data={[
                    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                  ]}
                  disabled={!editing}
                  {...form.getInputProps('dateFormat')}
                />
                <Select
                  label="Time Format"
                  data={[
                    { value: '12h', label: '12 Hour' },
                    { value: '24h', label: '24 Hour' },
                  ]}
                  disabled={!editing}
                  {...form.getInputProps('timeFormat')}
                />
              </Group>
              <Select
                label="Timezone"
                data={[
                  { value: 'America/New_York', label: 'Eastern Time' },
                  { value: 'America/Chicago', label: 'Central Time' },
                  { value: 'America/Denver', label: 'Mountain Time' },
                  { value: 'America/Los_Angeles', label: 'Pacific Time' },
                ]}
                disabled={!editing}
                {...form.getInputProps('timezone')}
              />
            </Stack>
          </div>

          <Divider />

          {/* Notification Settings */}
          <div>
            <Title order={4} mb="md">Notifications</Title>
            <Stack gap="md">
              <Switch
                label="Email Notifications"
                description="Receive notifications via email"
                disabled={!editing}
                {...form.getInputProps('notifications.email', { type: 'checkbox' })}
              />
              <Switch
                label="Push Notifications"
                description="Receive browser push notifications"
                disabled={!editing}
                {...form.getInputProps('notifications.push', { type: 'checkbox' })}
              />
              <Switch
                label="SMS Notifications"
                description="Receive notifications via text message"
                disabled={!editing}
                {...form.getInputProps('notifications.sms', { type: 'checkbox' })}
              />
            </Stack>
          </div>

          <Divider />

          {/* Dashboard Settings */}
          <div>
            <Title order={4} mb="md">Dashboard Preferences</Title>
            <Stack gap="md">
              <Switch
                label="Show Upcoming Tasks"
                description="Display upcoming tasks on dashboard"
                disabled={!editing}
                {...form.getInputProps('dashboard.showUpcomingTasks', { type: 'checkbox' })}
              />
              <Switch
                label="Show Recent Communications"
                description="Display recent communications on dashboard"
                disabled={!editing}
                {...form.getInputProps('dashboard.showRecentCommunications', { type: 'checkbox' })}
              />
              <NumberInput
                label="Maximum Tasks to Display"
                description="Number of tasks to show in dashboard widgets"
                min={1}
                max={20}
                disabled={!editing}
                {...form.getInputProps('dashboard.maxTasksDisplay')}
              />
            </Stack>
          </div>

          {editing && (
            <Group justify="flex-end" mt="xl">
              <Button
                variant="light"
                onClick={() => {
                  setEditing(false);
                  form.reset();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
              >
                Save Preferences
              </Button>
            </Group>
          )}
        </Stack>
      </form>

      {onClose && (
        <Group justify="center" mt="xl">
          <Button variant="light" onClick={onClose}>
            Close
          </Button>
        </Group>
      )}
    </Paper>
  );
}
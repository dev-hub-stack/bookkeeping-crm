'use client';

import { useState } from 'react';
import {
  Card,
  Title,
  TextInput,
  Textarea,
  Select,
  Switch,
  Button,
  Group,
  Stack,
  FileInput,
  ColorInput,
  Grid,
  Divider,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconUpload, IconInfoCircle, IconCheck } from '@tabler/icons-react';

interface FirmSettings {
  name: string;
  displayName: string;
  description: string;
  industry: string;
  timezone: string;
  fiscalYearEnd: string;
  logo?: File;
  primaryColor: string;
  secondaryColor: string;
  whiteLabel: {
    enabled: boolean;
    customDomain: string;
    hideKiroBranding: boolean;
    customFooter: string;
  };
  billing: {
    plan: string;
    seats: number;
    billingEmail: string;
    autoRenewal: boolean;
  };
  preferences: {
    defaultTaskView: string;
    maxTasksPerUser: number;
    workingHours: {
      start: string;
      end: string;
    };
    workingDays: string[];
    timeZone: string;
  };
}

const industries = [
  'Accounting & Bookkeeping',
  'Tax Preparation',
  'Financial Services',
  'Consulting',
  'Other'
];

const timezones = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'Pacific/Honolulu'
];

const billingPlans = [
  { value: 'starter', label: 'Starter - $29/month' },
  { value: 'professional', label: 'Professional - $79/month' },
  { value: 'enterprise', label: 'Enterprise - $199/month' }
];

export function FirmSettings() {
  const [loading, setLoading] = useState(false);

  const form = useForm<FirmSettings>({
    initialValues: {
      name: 'Acme Bookkeeping LLC',
      displayName: 'Acme Bookkeeping',
      description: 'Professional bookkeeping and accounting services',
      industry: 'Accounting & Bookkeeping',
      timezone: 'America/New_York',
      fiscalYearEnd: '12-31',
      primaryColor: '#1c7ed6',
      secondaryColor: '#495057',
      whiteLabel: {
        enabled: false,
        customDomain: '',
        hideKiroBranding: false,
        customFooter: ''
      },
      billing: {
        plan: 'professional',
        seats: 5,
        billingEmail: 'billing@acmebookkeeping.com',
        autoRenewal: true
      },
      preferences: {
        defaultTaskView: 'board',
        maxTasksPerUser: 5,
        workingHours: {
          start: '09:00',
          end: '17:00'
        },
        workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        timeZone: 'America/New_York'
      }
    },
    validate: {
      name: (value) => value.length < 2 ? 'Firm name must be at least 2 characters' : null,
      displayName: (value) => value.length < 2 ? 'Display name must be at least 2 characters' : null,
      'billing.billingEmail': (value) => !/^\S+@\S+$/.test(value) ? 'Invalid email address' : null,
      'whiteLabel.customDomain': (value, values) => 
        values.whiteLabel.enabled && !value ? 'Custom domain is required when white label is enabled' : null
    }
  });

  const handleSubmit = async (values: FirmSettings) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      notifications.show({
        title: 'Settings Updated',
        message: 'Firm settings have been successfully updated',
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update firm settings',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="lg">
        {/* Basic Information */}
        <Card withBorder>
          <Title order={3} mb="md">Basic Information</Title>
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="Firm Name"
                placeholder="Enter firm name"
                required
                {...form.getInputProps('name')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Display Name"
                placeholder="Enter display name"
                required
                {...form.getInputProps('displayName')}
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <Textarea
                label="Description"
                placeholder="Brief description of your firm"
                rows={3}
                {...form.getInputProps('description')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Industry"
                placeholder="Select industry"
                data={industries}
                {...form.getInputProps('industry')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Timezone"
                placeholder="Select timezone"
                data={timezones}
                searchable
                {...form.getInputProps('timezone')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Fiscal Year End"
                placeholder="MM-DD"
                {...form.getInputProps('fiscalYearEnd')}
              />
            </Grid.Col>
          </Grid>
        </Card>

        {/* Branding & White Label */}
        <Card withBorder>
          <Title order={3} mb="md">Branding & White Label</Title>
          <Stack gap="md">
            <FileInput
              label="Company Logo"
              placeholder="Upload logo"
              accept="image/*"
              leftSection={<IconUpload size={16} />}
              {...form.getInputProps('logo')}
            />
            
            <Grid>
              <Grid.Col span={6}>
                <ColorInput
                  label="Primary Color"
                  placeholder="Select primary color"
                  {...form.getInputProps('primaryColor')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <ColorInput
                  label="Secondary Color"
                  placeholder="Select secondary color"
                  {...form.getInputProps('secondaryColor')}
                />
              </Grid.Col>
            </Grid>

            <Divider label="White Label Options" labelPosition="left" />
            
            <Switch
              label="Enable White Label"
              description="Remove Kiro branding and use custom domain"
              {...form.getInputProps('whiteLabel.enabled', { type: 'checkbox' })}
            />

            {form.values.whiteLabel.enabled && (
              <Stack gap="sm">
                <TextInput
                  label="Custom Domain"
                  placeholder="app.yourfirm.com"
                  required
                  {...form.getInputProps('whiteLabel.customDomain')}
                />
                <Switch
                  label="Hide Kiro Branding"
                  description="Remove all Kiro references from the interface"
                  {...form.getInputProps('whiteLabel.hideKiroBranding', { type: 'checkbox' })}
                />
                <Textarea
                  label="Custom Footer"
                  placeholder="Custom footer text or HTML"
                  rows={2}
                  {...form.getInputProps('whiteLabel.customFooter')}
                />
              </Stack>
            )}
          </Stack>
        </Card>

        {/* Billing & Subscription */}
        <Card withBorder>
          <Title order={3} mb="md">Billing & Subscription</Title>
          <Stack gap="md">
            <Alert icon={<IconInfoCircle size={16} />} color="blue">
              Current plan: Professional - Next billing date: January 15, 2025
            </Alert>
            
            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Billing Plan"
                  data={billingPlans}
                  {...form.getInputProps('billing.plan')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Number of Seats"
                  type="number"
                  min={1}
                  {...form.getInputProps('billing.seats')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <TextInput
                  label="Billing Email"
                  type="email"
                  required
                  {...form.getInputProps('billing.billingEmail')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Switch
                  label="Auto Renewal"
                  description="Automatically renew subscription"
                  {...form.getInputProps('billing.autoRenewal', { type: 'checkbox' })}
                />
              </Grid.Col>
            </Grid>
          </Stack>
        </Card>

        {/* Firm Preferences */}
        <Card withBorder>
          <Title order={3} mb="md">Firm Preferences</Title>
          <Grid>
            <Grid.Col span={6}>
              <Select
                label="Default Task View"
                data={[
                  { value: 'board', label: 'Board View' },
                  { value: 'list', label: 'List View' },
                  { value: 'calendar', label: 'Calendar View' },
                  { value: 'gantt', label: 'Gantt Chart' }
                ]}
                {...form.getInputProps('preferences.defaultTaskView')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Max Tasks Per User"
                type="number"
                min={1}
                max={10}
                {...form.getInputProps('preferences.maxTasksPerUser')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Working Hours Start"
                type="time"
                {...form.getInputProps('preferences.workingHours.start')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="Working Hours End"
                type="time"
                {...form.getInputProps('preferences.workingHours.end')}
              />
            </Grid.Col>
          </Grid>
        </Card>

        <Group justify="flex-end">
          <Button type="submit" loading={loading}>
            Save Settings
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
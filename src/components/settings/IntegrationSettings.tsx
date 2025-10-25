'use client';

import { useState } from 'react';
import {
  Card,
  Text,
  TextInput,
  Select,
  Button,
  Group,
  Stack,
  Badge,
  Alert,
  Grid,
  Divider,
  ActionIcon,
  Modal,
  PasswordInput,
  Tabs,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconPlug,
  IconCheck,
  IconSettings,
  IconMail,
  IconPhone,
  IconCalculator,
  IconFileText,
  IconRefresh,
  IconAlertTriangle,
} from '@tabler/icons-react';

interface Integration {
  id: string;
  name: string;
  type: 'accounting' | 'email' | 'phone' | 'tax' | 'payroll' | 'banking';
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  description: string;
  icon: React.ReactNode;
  isRequired: boolean;
  lastSync?: Date;
  settings?: Record<string, unknown>;
}

interface IntegrationConfig {
  clientId?: string;
  clientSecret?: string;
  apiKey?: string;
  username?: string;
  password?: string;
  baseUrl?: string;
  webhookUrl?: string;
  syncFrequency?: string;
  enabledFeatures?: string[];
}

const mockIntegrations: Integration[] = [
  {
    id: 'quickbooks',
    name: 'QuickBooks Online',
    type: 'accounting',
    status: 'connected',
    description: 'Sync clients, transactions, and financial data',
    icon: <IconCalculator size={20} />,
    isRequired: false,
    lastSync: new Date('2024-12-10T10:30:00'),
    settings: {
      syncFrequency: 'hourly',
      enabledFeatures: ['clients', 'transactions', 'reports']
    }
  },
  {
    id: 'xero',
    name: 'Xero',
    type: 'accounting',
    status: 'disconnected',
    description: 'Alternative accounting software integration',
    icon: <IconCalculator size={20} />,
    isRequired: false
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    type: 'email',
    status: 'connected',
    description: 'Email integration and calendar sync',
    icon: <IconMail size={20} />,
    isRequired: false,
    lastSync: new Date('2024-12-10T11:45:00'),
    settings: {
      syncFrequency: 'real-time',
      enabledFeatures: ['email', 'calendar', 'contacts']
    }
  },
  {
    id: 'gmail',
    name: 'Gmail',
    type: 'email',
    status: 'disconnected',
    description: 'Google email and calendar integration',
    icon: <IconMail size={20} />,
    isRequired: false
  },
  {
    id: 'twilio',
    name: 'Twilio',
    type: 'phone',
    status: 'error',
    description: 'SMS and voice communication',
    icon: <IconPhone size={20} />,
    isRequired: false,
    lastSync: new Date('2024-12-09T15:20:00')
  },
  {
    id: 'track1099',
    name: 'Track1099',
    type: 'tax',
    status: 'pending',
    description: '1099 e-filing and compliance',
    icon: <IconFileText size={20} />,
    isRequired: false
  },
  {
    id: 'gusto',
    name: 'Gusto',
    type: 'payroll',
    status: 'disconnected',
    description: 'Payroll processing and HR',
    icon: <IconCalculator size={20} />,
    isRequired: false
  }
];

export function IntegrationSettings() {
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string | null>('all');
  const [configOpened, { open: openConfig, close: closeConfig }] = useDisclosure(false);

  const configForm = useForm<IntegrationConfig>({
    initialValues: {
      clientId: '',
      clientSecret: '',
      apiKey: '',
      username: '',
      password: '',
      baseUrl: '',
      webhookUrl: '',
      syncFrequency: 'hourly',
      enabledFeatures: []
    }
  });

  const handleConnect = async (integration: Integration) => {
    setLoading(true);
    try {
      // Simulate OAuth flow or API connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIntegrations(prev => prev.map(int => 
        int.id === integration.id 
          ? { ...int, status: 'connected', lastSync: new Date() }
          : int
      ));
      
      notifications.show({
        title: 'Integration Connected',
        message: `${integration.name} has been successfully connected`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Connection Failed',
        message: `Failed to connect to ${integration.name}`,
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async (integration: Integration) => {
    if (!confirm(`Are you sure you want to disconnect ${integration.name}?`)) {
      return;
    }

    try {
      setIntegrations(prev => prev.map(int => 
        int.id === integration.id 
          ? { ...int, status: 'disconnected', lastSync: undefined }
          : int
      ));
      
      notifications.show({
        title: 'Integration Disconnected',
        message: `${integration.name} has been disconnected`,
        color: 'orange'
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: `Failed to disconnect ${integration.name}`,
        color: 'red'
      });
    }
  };

  const handleSync = async (integration: Integration) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIntegrations(prev => prev.map(int => 
        int.id === integration.id 
          ? { ...int, lastSync: new Date() }
          : int
      ));
      
      notifications.show({
        title: 'Sync Complete',
        message: `${integration.name} data has been synchronized`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Sync Failed',
        message: `Failed to sync ${integration.name}`,
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const openConfigModal = (integration: Integration) => {
    setSelectedIntegration(integration);
    configForm.setValues({
      syncFrequency: integration.settings?.syncFrequency || 'hourly',
      enabledFeatures: integration.settings?.enabledFeatures || [],
      ...integration.settings
    });
    openConfig();
  };

  const handleSaveConfig = async (values: IntegrationConfig) => {
    if (!selectedIntegration) return;
    
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIntegrations(prev => prev.map(int => 
        int.id === selectedIntegration.id 
          ? { ...int, settings: { ...int.settings, ...values } }
          : int
      ));
      
      closeConfig();
      setSelectedIntegration(null);
      
      notifications.show({
        title: 'Settings Updated',
        message: `${selectedIntegration.name} settings have been updated`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update settings',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Integration['status']) => {
    switch (status) {
      case 'connected': return 'green';
      case 'disconnected': return 'gray';
      case 'error': return 'red';
      case 'pending': return 'yellow';
      default: return 'gray';
    }
  };

  const getStatusLabel = (status: Integration['status']) => {
    switch (status) {
      case 'connected': return 'Connected';
      case 'disconnected': return 'Disconnected';
      case 'error': return 'Error';
      case 'pending': return 'Pending';
      default: return 'Unknown';
    }
  };

  const filteredIntegrations = activeTab === 'all' 
    ? integrations 
    : integrations.filter(int => int.type === activeTab);

  return (
    <Stack gap="lg">
      <Alert icon={<IconAlertTriangle size={16} />} color="blue">
        Integrations allow Kiro to sync data with your existing tools and automate workflows. 
        Some integrations may require additional setup or subscription fees.
      </Alert>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="all">All Integrations</Tabs.Tab>
          <Tabs.Tab value="accounting" leftSection={<IconCalculator size={16} />}>
            Accounting
          </Tabs.Tab>
          <Tabs.Tab value="email" leftSection={<IconMail size={16} />}>
            Email
          </Tabs.Tab>
          <Tabs.Tab value="phone" leftSection={<IconPhone size={16} />}>
            Communication
          </Tabs.Tab>
          <Tabs.Tab value="tax" leftSection={<IconFileText size={16} />}>
            Tax & Compliance
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value={activeTab} pt="lg">
          <Grid>
            {filteredIntegrations.map((integration) => (
              <Grid.Col key={integration.id} span={{ base: 12, md: 6, lg: 4 }}>
                <Card withBorder h="100%">
                  <Stack gap="md" h="100%">
                    <Group justify="space-between">
                      <Group gap="sm">
                        {integration.icon}
                        <div>
                          <Text size="sm" fw={500}>{integration.name}</Text>
                          <Badge 
                            size="xs" 
                            color={getStatusColor(integration.status)}
                            variant="light"
                          >
                            {getStatusLabel(integration.status)}
                          </Badge>
                        </div>
                      </Group>
                      {integration.isRequired && (
                        <Badge size="xs" color="red" variant="light">
                          Required
                        </Badge>
                      )}
                    </Group>

                    <Text size="sm" c="dimmed" style={{ flex: 1 }}>
                      {integration.description}
                    </Text>

                    {integration.lastSync && (
                      <Text size="xs" c="dimmed">
                        Last sync: {integration.lastSync.toLocaleString()}
                      </Text>
                    )}

                    <Divider />

                    <Group justify="space-between">
                      {integration.status === 'connected' ? (
                        <Group gap="xs">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleSync(integration)}
                            loading={loading}
                          >
                            <IconRefresh size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            onClick={() => openConfigModal(integration)}
                          >
                            <IconSettings size={16} />
                          </ActionIcon>
                        </Group>
                      ) : (
                        <div />
                      )}

                      {integration.status === 'connected' ? (
                        <Button
                          size="xs"
                          variant="subtle"
                          color="red"
                          onClick={() => handleDisconnect(integration)}
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <Button
                          size="xs"
                          onClick={() => handleConnect(integration)}
                          loading={loading}
                          leftSection={<IconPlug size={14} />}
                        >
                          Connect
                        </Button>
                      )}
                    </Group>
                  </Stack>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        </Tabs.Panel>
      </Tabs>

      {/* Configuration Modal */}
      <Modal 
        opened={configOpened} 
        onClose={closeConfig} 
        title={`Configure ${selectedIntegration?.name}`} 
        size="md"
      >
        {selectedIntegration && (
          <form onSubmit={configForm.onSubmit(handleSaveConfig)}>
            <Stack gap="md">
              {selectedIntegration.type === 'accounting' && (
                <>
                  <Select
                    label="Sync Frequency"
                    placeholder="Select sync frequency"
                    data={[
                      { value: 'real-time', label: 'Real-time' },
                      { value: 'hourly', label: 'Every hour' },
                      { value: 'daily', label: 'Daily' },
                      { value: 'weekly', label: 'Weekly' },
                      { value: 'manual', label: 'Manual only' }
                    ]}
                    {...configForm.getInputProps('syncFrequency')}
                  />
                  
                  <Select
                    label="Enabled Features"
                    placeholder="Select features to sync"
                    data={[
                      { value: 'clients', label: 'Clients & Customers' },
                      { value: 'transactions', label: 'Transactions' },
                      { value: 'reports', label: 'Financial Reports' },
                      { value: 'items', label: 'Items & Services' },
                      { value: 'vendors', label: 'Vendors' }
                    ]}
                    multiple
                    {...configForm.getInputProps('enabledFeatures')}
                  />
                </>
              )}

              {selectedIntegration.type === 'email' && (
                <>
                  <Select
                    label="Sync Frequency"
                    placeholder="Select sync frequency"
                    data={[
                      { value: 'real-time', label: 'Real-time (Push notifications)' },
                      { value: '15min', label: 'Every 15 minutes' },
                      { value: 'hourly', label: 'Every hour' },
                      { value: 'manual', label: 'Manual only' }
                    ]}
                    {...configForm.getInputProps('syncFrequency')}
                  />
                  
                  <Select
                    label="Enabled Features"
                    placeholder="Select features to sync"
                    data={[
                      { value: 'email', label: 'Email Messages' },
                      { value: 'calendar', label: 'Calendar Events' },
                      { value: 'contacts', label: 'Contacts' },
                      { value: 'tasks', label: 'Tasks' }
                    ]}
                    multiple
                    {...configForm.getInputProps('enabledFeatures')}
                  />
                </>
              )}

              {selectedIntegration.type === 'phone' && (
                <>
                  <TextInput
                    label="Account SID"
                    placeholder="Enter Twilio Account SID"
                    {...configForm.getInputProps('clientId')}
                  />
                  
                  <PasswordInput
                    label="Auth Token"
                    placeholder="Enter Twilio Auth Token"
                    {...configForm.getInputProps('clientSecret')}
                  />
                  
                  <TextInput
                    label="Phone Number"
                    placeholder="Enter Twilio phone number"
                    {...configForm.getInputProps('username')}
                  />
                </>
              )}

              {selectedIntegration.type === 'tax' && (
                <>
                  <TextInput
                    label="API Key"
                    placeholder="Enter API key"
                    {...configForm.getInputProps('apiKey')}
                  />
                  
                  <TextInput
                    label="Webhook URL"
                    placeholder="Enter webhook URL"
                    {...configForm.getInputProps('webhookUrl')}
                  />
                </>
              )}

              <Group justify="flex-end" mt="md">
                <Button variant="subtle" onClick={closeConfig}>
                  Cancel
                </Button>
                <Button type="submit" loading={loading}>
                  Save Configuration
                </Button>
              </Group>
            </Stack>
          </form>
        )}
      </Modal>
    </Stack>
  );
}
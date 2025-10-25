'use client';

import { useState } from 'react';
import {
  Card,
  Group,
  Text,
  Badge,
  Select,
  Stack,
  Grid,
  Alert,
  Avatar,
  Tooltip,
  RingProgress,
  Center,
  Button,
  Modal,
  Textarea,
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconShield,
  IconBell,
  IconMessageCircle,
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { BurnoutMetric, User } from '@/lib/sample-data/types';

interface BurnoutAlert {
  user: User;
  metric: BurnoutMetric;
  alertType: 'overtime' | 'consecutive_days' | 'weekend_work' | 'high_score';
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export function BurnoutMonitor() {
  const [sampleData] = useState(() => generateAllSampleData());
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [interventionModalOpen, setInterventionModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<BurnoutAlert | null>(null);
  const [interventionNote, setInterventionNote] = useState('');

  const bookkeepers = sampleData.users.filter(u => u.role === 'bookkeeper');

  // Get latest burnout metrics for each user
  const getLatestMetrics = (): BurnoutMetric[] => {
    const userMetrics = new Map<string, BurnoutMetric>();
    
    sampleData.burnoutMetrics.forEach(metric => {
      const existing = userMetrics.get(metric.userId);
      if (!existing || metric.weekStartDate > existing.weekStartDate) {
        userMetrics.set(metric.userId, metric);
      }
    });
    
    return Array.from(userMetrics.values());
  };

  // Generate burnout alerts
  const generateAlerts = (): BurnoutAlert[] => {
    const alerts: BurnoutAlert[] = [];
    const latestMetrics = getLatestMetrics();
    
    latestMetrics.forEach(metric => {
      const user = sampleData.users.find(u => u.id === metric.userId);
      if (!user) return;

      // Overtime alert
      if (metric.overtimeHours > 10) {
        alerts.push({
          user,
          metric,
          alertType: 'overtime',
          message: `${metric.overtimeHours} hours of overtime this week`,
          severity: metric.overtimeHours > 20 ? 'critical' : metric.overtimeHours > 15 ? 'high' : 'medium',
        });
      }

      // Consecutive days alert
      if (metric.consecutiveDays > 10) {
        alerts.push({
          user,
          metric,
          alertType: 'consecutive_days',
          message: `${metric.consecutiveDays} consecutive working days`,
          severity: metric.consecutiveDays > 14 ? 'critical' : 'high',
        });
      }

      // Weekend work alert
      if (metric.weekendHours > 5) {
        alerts.push({
          user,
          metric,
          alertType: 'weekend_work',
          message: `${metric.weekendHours} hours worked on weekends`,
          severity: metric.weekendHours > 10 ? 'high' : 'medium',
        });
      }

      // High burnout score alert
      if (metric.burnoutScore > 60) {
        alerts.push({
          user,
          metric,
          alertType: 'high_score',
          message: `Burnout risk score: ${metric.burnoutScore}/100`,
          severity: metric.riskLevel,
        });
      }
    });

    return alerts.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  };

  const latestMetrics = getLatestMetrics();
  const filteredMetrics = selectedUser === 'all' 
    ? latestMetrics 
    : latestMetrics.filter(metric => metric.userId === selectedUser);

  const alerts = generateAlerts();
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
  const highAlerts = alerts.filter(a => a.severity === 'high').length;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'orange';
      case 'critical': return 'red';
      default: return 'gray';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <IconAlertTriangle size={16} color="red" />;
      case 'high': return <IconAlertTriangle size={16} color="orange" />;
      case 'medium': return <IconBell size={16} color="yellow" />;
      default: return <IconShield size={16} color="green" />;
    }
  };

  const handleIntervention = (alert: BurnoutAlert) => {
    setSelectedAlert(alert);
    setInterventionModalOpen(true);
  };

  const handleSendIntervention = () => {
    if (selectedAlert && interventionNote.trim()) {
      console.log('Sending intervention:', {
        userId: selectedAlert.user.id,
        note: interventionNote,
        alertType: selectedAlert.alertType,
      });
      
      setInterventionModalOpen(false);
      setSelectedAlert(null);
      setInterventionNote('');
    }
  };

  return (
    <>
      <Stack gap="md">
        {/* Header and Controls */}
        <Card>
          <Group justify="space-between">
            <Group gap="xs">
              <IconShield size={20} />
              <Text fw={600}>Burnout Monitoring</Text>
            </Group>
            <Group gap="sm">
              <Select
                placeholder="Period"
                value={selectedPeriod}
                onChange={(value) => setSelectedPeriod(value || 'current')}
                data={[
                  { value: 'current', label: 'Current Week' },
                  { value: 'last', label: 'Last Week' },
                  { value: 'month', label: 'This Month' },
                ]}
                w={140}
              />
              <Select
                placeholder="Team Member"
                value={selectedUser}
                onChange={(value) => setSelectedUser(value || 'all')}
                data={[
                  { value: 'all', label: 'All Team Members' },
                  ...bookkeepers.map(user => ({
                    value: user.id,
                    label: `${user.firstName} ${user.lastName}`,
                  })),
                ]}
                w={180}
              />
            </Group>
          </Group>
        </Card>

        {/* Alert Summary */}
        <Grid>
          <Grid.Col span={6}>
            <Card>
              <Stack gap="xs" align="center">
                <IconAlertTriangle size={24} color="red" />
                <Text size="sm" c="dimmed">Critical Alerts</Text>
                <Text size="xl" fw={700} c="red">
                  {criticalAlerts}
                </Text>
              </Stack>
            </Card>
          </Grid.Col>
          
          <Grid.Col span={6}>
            <Card>
              <Stack gap="xs" align="center">
                <IconBell size={24} color="orange" />
                <Text size="sm" c="dimmed">High Priority</Text>
                <Text size="xl" fw={700} c="orange">
                  {highAlerts}
                </Text>
              </Stack>
            </Card>
          </Grid.Col>
        </Grid>

        {/* Active Alerts */}
        {alerts.length > 0 && (
          <Card>
            <Stack gap="md">
              <Text fw={600}>Active Burnout Alerts</Text>
              
              <Stack gap="sm">
                {alerts.slice(0, 5).map((alert, index) => (
                  <Alert
                    key={index}
                    icon={getSeverityIcon(alert.severity)}
                    color={getRiskColor(alert.severity)}
                    variant="light"
                  >
                    <Group justify="space-between">
                      <div>
                        <Text fw={500}>
                          {alert.user.firstName} {alert.user.lastName}
                        </Text>
                        <Text size="sm">{alert.message}</Text>
                      </div>
                      <Button
                        size="xs"
                        variant="outline"
                        leftSection={<IconMessageCircle size={14} />}
                        onClick={() => handleIntervention(alert)}
                      >
                        Intervene
                      </Button>
                    </Group>
                  </Alert>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Team Burnout Overview */}
        <Card>
          <Stack gap="md">
            <Text fw={600}>Team Burnout Risk Overview</Text>
            
            <Stack gap="sm">
              {filteredMetrics.map((metric) => {
                const user = sampleData.users.find(u => u.id === metric.userId);
                if (!user) return null;

                return (
                  <Card key={metric.id} withBorder bg="gray.0">
                    <Group justify="space-between">
                      <Group gap="md">
                        <Avatar size="md" color="blue">
                          {user.firstName[0]}{user.lastName[0]}
                        </Avatar>
                        
                        <div>
                          <Text fw={500}>
                            {user.firstName} {user.lastName}
                          </Text>
                          <Text size="sm" c="dimmed">
                            {metric.totalHours}h total, {metric.overtimeHours}h overtime
                          </Text>
                        </div>
                      </Group>

                      <Group gap="lg">
                        <div>
                          <Text size="xs" c="dimmed" ta="center">Consecutive Days</Text>
                          <Text size="sm" fw={500} ta="center">
                            {metric.consecutiveDays}
                          </Text>
                        </div>

                        <div>
                          <Text size="xs" c="dimmed" ta="center">Weekend Hours</Text>
                          <Text size="sm" fw={500} ta="center">
                            {metric.weekendHours}h
                          </Text>
                        </div>

                        <Tooltip label={`Burnout risk: ${metric.riskLevel}`}>
                          <Badge
                            color={getRiskColor(metric.riskLevel)}
                            variant="light"
                            size="sm"
                          >
                            {metric.riskLevel} risk
                          </Badge>
                        </Tooltip>

                        <Center>
                          <RingProgress
                            size={60}
                            thickness={6}
                            sections={[
                              {
                                value: metric.burnoutScore,
                                color: getRiskColor(metric.riskLevel),
                              },
                            ]}
                            label={
                              <Text size="xs" ta="center" fw={500}>
                                {metric.burnoutScore}
                              </Text>
                            }
                          />
                        </Center>
                      </Group>
                    </Group>

                    <Group gap="xl" mt="sm">
                      <div>
                        <Text size="xs" c="dimmed">Total Hours</Text>
                        <Text size="sm" fw={500}>{metric.totalHours}h</Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">Overtime</Text>
                        <Text size="sm" fw={500} c={metric.overtimeHours > 0 ? 'red' : 'green'}>
                          {metric.overtimeHours}h
                        </Text>
                      </div>
                      <div>
                        <Text size="xs" c="dimmed">Risk Score</Text>
                        <Text size="sm" fw={500} c={getRiskColor(metric.riskLevel)}>
                          {metric.burnoutScore}/100
                        </Text>
                      </div>
                    </Group>
                  </Card>
                );
              })}
            </Stack>
          </Stack>
        </Card>
      </Stack>

      {/* Intervention Modal */}
      <Modal
        opened={interventionModalOpen}
        onClose={() => setInterventionModalOpen(false)}
        title="Send Intervention Message"
        size="md"
      >
        {selectedAlert && (
          <Stack gap="md">
            <Alert icon={getSeverityIcon(selectedAlert.severity)} color={getRiskColor(selectedAlert.severity)} variant="light">
              <Text size="sm">
                <strong>{selectedAlert.user.firstName} {selectedAlert.user.lastName}</strong>
                <br />
                {selectedAlert.message}
              </Text>
            </Alert>

            <Textarea
              label="Intervention Message"
              placeholder="Write a supportive message to help address this burnout risk..."
              value={interventionNote}
              onChange={(e) => setInterventionNote(e.target.value)}
              minRows={4}
              autosize
            />

            <Group justify="flex-end" gap="sm">
              <Button variant="outline" onClick={() => setInterventionModalOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSendIntervention}
                disabled={!interventionNote.trim()}
              >
                Send Message
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
}
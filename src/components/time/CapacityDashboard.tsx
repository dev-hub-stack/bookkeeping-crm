'use client';

import { useState } from 'react';
import {
  Card,
  Group,
  Text,
  Progress,
  Badge,
  Select,
  Grid,
  Stack,
  Avatar,
  Tooltip,
  Alert,
  RingProgress,
  Center,
} from '@mantine/core';
import {
  IconUsers,
  IconCalendar,
  IconTrendingUp,
  IconAlertTriangle,
  IconClock,
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { User } from '@/lib/sample-data/types';

interface TeamMemberCapacity {
  user: User;
  availableHours: number;
  scheduledHours: number;
  actualHours: number;
  utilizationRate: number;
  overloadRisk: 'low' | 'medium' | 'high';
}

export function CapacityDashboard() {
  const [sampleData] = useState(() => generateAllSampleData());
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedTeamMember, setSelectedTeamMember] = useState<string>('all');

  const bookkeepers = sampleData.users.filter(u => u.role === 'bookkeeper');

  // Calculate team capacity metrics
  const getTeamCapacity = (): TeamMemberCapacity[] => {
    return bookkeepers.map(user => {
      const userCapacityEntries = sampleData.capacityEntries.filter(
        entry => entry.userId === user.id && entry.type === 'work'
      );

      const availableHours = userCapacityEntries.reduce((sum, entry) => sum + entry.availableHours, 0);
      const scheduledHours = userCapacityEntries.reduce((sum, entry) => sum + entry.scheduledHours, 0);
      const actualHours = userCapacityEntries.reduce((sum, entry) => sum + entry.actualHours, 0);
      
      const utilizationRate = availableHours > 0 ? (actualHours / availableHours) * 100 : 0;
      
      let overloadRisk: 'low' | 'medium' | 'high' = 'low';
      if (utilizationRate > 90) overloadRisk = 'high';
      else if (utilizationRate > 75) overloadRisk = 'medium';

      return {
        user,
        availableHours,
        scheduledHours,
        actualHours,
        utilizationRate,
        overloadRisk,
      };
    });
  };

  const teamCapacity = getTeamCapacity();
  const filteredCapacity = selectedTeamMember === 'all' 
    ? teamCapacity 
    : teamCapacity.filter(tc => tc.user.id === selectedTeamMember);

  // Overall team metrics
  const totalAvailable = teamCapacity.reduce((sum, tc) => sum + tc.availableHours, 0);

  const totalActual = teamCapacity.reduce((sum, tc) => sum + tc.actualHours, 0);
  const teamUtilization = totalAvailable > 0 ? (totalActual / totalAvailable) * 100 : 0;

  const highRiskMembers = teamCapacity.filter(tc => tc.overloadRisk === 'high').length;
  const mediumRiskMembers = teamCapacity.filter(tc => tc.overloadRisk === 'medium').length;

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'green';
      case 'medium': return 'yellow';
      case 'high': return 'red';
      default: return 'gray';
    }
  };

  const getUtilizationColor = (rate: number) => {
    if (rate > 90) return 'red';
    if (rate > 75) return 'yellow';
    if (rate > 50) return 'green';
    return 'blue';
  };

  return (
    <Stack gap="md">
      {/* Header and Controls */}
      <Card>
        <Group justify="space-between">
          <Group gap="xs">
            <IconUsers size={20} />
            <Text fw={600}>Team Capacity Dashboard</Text>
          </Group>
          <Group gap="sm">
            <Select
              placeholder="Period"
              value={selectedPeriod}
              onChange={(value) => setSelectedPeriod(value || 'week')}
              data={[
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                { value: 'quarter', label: 'This Quarter' },
              ]}
              w={120}
            />
            <Select
              placeholder="Team Member"
              value={selectedTeamMember}
              onChange={(value) => setSelectedTeamMember(value || 'all')}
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

      {/* Overall Team Metrics */}
      <Grid>
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconClock size={24} color="blue" />
              <Text size="sm" c="dimmed">Team Utilization</Text>
              <Text size="xl" fw={700} c={getUtilizationColor(teamUtilization)}>
                {teamUtilization.toFixed(1)}%
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconCalendar size={24} color="green" />
              <Text size="sm" c="dimmed">Available Hours</Text>
              <Text size="xl" fw={700}>
                {totalAvailable.toFixed(0)}h
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconTrendingUp size={24} color="orange" />
              <Text size="sm" c="dimmed">Actual Hours</Text>
              <Text size="xl" fw={700}>
                {totalActual.toFixed(0)}h
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={3}>
          <Card>
            <Stack gap="xs" align="center">
              <IconAlertTriangle size={24} color="red" />
              <Text size="sm" c="dimmed">At Risk</Text>
              <Text size="xl" fw={700} c="red">
                {highRiskMembers + mediumRiskMembers}
              </Text>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Risk Alerts */}
      {(highRiskMembers > 0 || mediumRiskMembers > 0) && (
        <Alert icon={<IconAlertTriangle size={16} />} color="orange" variant="light">
          <Text size="sm">
            <strong>Capacity Alert:</strong> {highRiskMembers} team member(s) at high risk of overload, 
            {mediumRiskMembers} at medium risk. Consider redistributing workload.
          </Text>
        </Alert>
      )}

      {/* Team Member Details */}
      <Card>
        <Stack gap="md">
          <Text fw={600}>Team Member Capacity</Text>
          
          <Stack gap="sm">
            {filteredCapacity.map((tc) => (
              <Card key={tc.user.id} withBorder bg="gray.0">
                <Group justify="space-between">
                  <Group gap="md">
                    <Avatar size="md" color="blue">
                      {tc.user.firstName[0]}{tc.user.lastName[0]}
                    </Avatar>
                    
                    <div>
                      <Text fw={500}>
                        {tc.user.firstName} {tc.user.lastName}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {tc.actualHours.toFixed(1)}h / {tc.availableHours.toFixed(1)}h available
                      </Text>
                    </div>
                  </Group>

                  <Group gap="lg">
                    <div style={{ width: 200 }}>
                      <Group justify="space-between" mb={4}>
                        <Text size="xs" c="dimmed">Utilization</Text>
                        <Text size="xs" fw={500}>
                          {tc.utilizationRate.toFixed(1)}%
                        </Text>
                      </Group>
                      <Progress
                        value={tc.utilizationRate}
                        color={getUtilizationColor(tc.utilizationRate)}
                        size="sm"
                      />
                    </div>

                    <Tooltip label={`${tc.overloadRisk} risk of overload`}>
                      <Badge
                        color={getRiskColor(tc.overloadRisk)}
                        variant="light"
                        size="sm"
                      >
                        {tc.overloadRisk} risk
                      </Badge>
                    </Tooltip>

                    <Center>
                      <RingProgress
                        size={60}
                        thickness={6}
                        sections={[
                          {
                            value: Math.min(tc.utilizationRate, 100),
                            color: getUtilizationColor(tc.utilizationRate),
                          },
                        ]}
                        label={
                          <Text size="xs" ta="center" fw={500}>
                            {tc.utilizationRate.toFixed(0)}%
                          </Text>
                        }
                      />
                    </Center>
                  </Group>
                </Group>

                <Group gap="xl" mt="sm">
                  <div>
                    <Text size="xs" c="dimmed">Scheduled</Text>
                    <Text size="sm" fw={500}>{tc.scheduledHours.toFixed(1)}h</Text>
                  </div>
                  <div>
                    <Text size="xs" c="dimmed">Actual</Text>
                    <Text size="sm" fw={500}>{tc.actualHours.toFixed(1)}h</Text>
                  </div>
                  <div>
                    <Text size="xs" c="dimmed">Variance</Text>
                    <Text 
                      size="sm" 
                      fw={500}
                      c={tc.actualHours > tc.scheduledHours ? 'red' : 'green'}
                    >
                      {tc.actualHours > tc.scheduledHours ? '+' : ''}
                      {(tc.actualHours - tc.scheduledHours).toFixed(1)}h
                    </Text>
                  </div>
                </Group>
              </Card>
            ))}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
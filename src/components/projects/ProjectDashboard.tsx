'use client';

import { useState, useEffect } from 'react';
import { 
  Grid, 
  Card, 
  Text, 
  Badge, 
  Progress, 
  Group, 
  Stack,
  ActionIcon,
  Menu,
  Avatar,
  Tooltip,
  Button,
  Modal,
  Select,
  TextInput,
  Textarea,
  NumberInput,
  DateInput
} from '@mantine/core';
import { 
  IconDots, 
  IconEdit, 
  IconTrash, 
  IconEye,
  IconCalendar,
  IconUsers,
  IconClock,
  IconTarget,
  IconPlus,
  IconCheck,
  IconAlertTriangle
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import type { Project, Client, User } from '@/lib/sample-data/types';

interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: Date;
  completedDate?: Date;
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  assignedUserId?: string;
  order: number;
}

interface ExtendedProject extends Project {
  client: Client;
  milestones: ProjectMilestone[];
  assignedUsers: User[];
  completionPercentage: number;
}

export function ProjectDashboard() {
  const [projects, setProjects] = useState<ExtendedProject[]>([]);
  const [selectedProject, setSelectedProject] = useState<ExtendedProject | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const sampleData = generateAllSampleData();
    
    // Create sample milestones for projects
    const projectsWithMilestones: ExtendedProject[] = sampleData.projects.map(project => {
      const client = sampleData.clients.find(c => c.id === project.clientId)!;
      const assignedUsers = sampleData.users.filter(u => u.role === 'bookkeeper').slice(0, 2);
      
      // Generate milestones based on project type
      const milestones: ProjectMilestone[] = [];
      const baseDate = new Date(project.startDate);
      
      if (project.name.includes('Cleanup')) {
        milestones.push(
          {
            id: `${project.id}-m1`,
            projectId: project.id,
            title: 'Initial Assessment',
            description: 'Review existing records and identify issues',
            dueDate: new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000),
            status: 'completed',
            completedDate: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000),
            assignedUserId: assignedUsers[0]?.id,
            order: 1
          },
          {
            id: `${project.id}-m2`,
            projectId: project.id,
            title: 'Data Correction',
            description: 'Fix identified issues and reconcile accounts',
            dueDate: new Date(baseDate.getTime() + 10 * 24 * 60 * 60 * 1000),
            status: 'in_progress',
            assignedUserId: assignedUsers[0]?.id,
            order: 2
          },
          {
            id: `${project.id}-m3`,
            projectId: project.id,
            title: 'Final Review',
            description: 'Quality check and client approval',
            dueDate: new Date(baseDate.getTime() + 14 * 24 * 60 * 60 * 1000),
            status: 'not_started',
            assignedUserId: assignedUsers[1]?.id,
            order: 3
          }
        );
      } else if (project.name.includes('Setup')) {
        milestones.push(
          {
            id: `${project.id}-m1`,
            projectId: project.id,
            title: 'System Configuration',
            description: 'Set up accounting software and chart of accounts',
            dueDate: new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000),
            status: 'completed',
            completedDate: new Date(baseDate.getTime() + 4 * 24 * 60 * 60 * 1000),
            assignedUserId: assignedUsers[0]?.id,
            order: 1
          },
          {
            id: `${project.id}-m2`,
            projectId: project.id,
            title: 'Data Migration',
            description: 'Import historical data and transactions',
            dueDate: new Date(baseDate.getTime() + 12 * 24 * 60 * 60 * 1000),
            status: 'in_progress',
            assignedUserId: assignedUsers[1]?.id,
            order: 2
          },
          {
            id: `${project.id}-m3`,
            projectId: project.id,
            title: 'Training & Handoff',
            description: 'Train client and establish ongoing processes',
            dueDate: new Date(baseDate.getTime() + 18 * 24 * 60 * 60 * 1000),
            status: 'not_started',
            assignedUserId: assignedUsers[0]?.id,
            order: 3
          }
        );
      } else {
        // Generic milestones
        milestones.push(
          {
            id: `${project.id}-m1`,
            projectId: project.id,
            title: 'Project Kickoff',
            description: 'Initial client meeting and requirements gathering',
            dueDate: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000),
            status: 'completed',
            completedDate: new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000),
            assignedUserId: assignedUsers[0]?.id,
            order: 1
          },
          {
            id: `${project.id}-m2`,
            projectId: project.id,
            title: 'Work Execution',
            description: 'Complete main project deliverables',
            dueDate: new Date(baseDate.getTime() + 14 * 24 * 60 * 60 * 1000),
            status: 'in_progress',
            assignedUserId: assignedUsers[1]?.id,
            order: 2
          },
          {
            id: `${project.id}-m3`,
            projectId: project.id,
            title: 'Delivery & Review',
            description: 'Present results and get client approval',
            dueDate: new Date(baseDate.getTime() + 21 * 24 * 60 * 60 * 1000),
            status: 'not_started',
            assignedUserId: assignedUsers[0]?.id,
            order: 3
          }
        );
      }

      // Calculate completion percentage
      const completedMilestones = milestones.filter(m => m.status === 'completed').length;
      const completionPercentage = Math.round((completedMilestones / milestones.length) * 100);

      return {
        ...project,
        client,
        milestones,
        assignedUsers,
        completionPercentage
      };
    });

    setProjects(projectsWithMilestones);
  }, []);

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active': return 'blue';
      case 'completed': return 'green';
      case 'on_hold': return 'yellow';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  const getMilestoneStatusColor = (status: ProjectMilestone['status']) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'overdue': return 'red';
      case 'not_started': return 'gray';
      default: return 'gray';
    }
  };

  const handleProjectClick = (project: ExtendedProject) => {
    setSelectedProject(project);
    setEditMode(false);
    setModalOpened(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <>
      <Grid>
        {projects.map((project) => (
          <Grid.Col key={project.id} span={{ base: 12, md: 6, lg: 4 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder className="h-full">
              <Group justify="space-between" mb="xs">
                <Text fw={500} size="lg" className="truncate">
                  {project.name}
                </Text>
                <Menu shadow="md" width={200}>
                  <Menu.Target>
                    <ActionIcon variant="subtle" color="gray">
                      <IconDots size={16} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item 
                      leftSection={<IconEye size={14} />}
                      onClick={() => handleProjectClick(project)}
                    >
                      View Details
                    </Menu.Item>
                    <Menu.Item leftSection={<IconEdit size={14} />}>
                      Edit Project
                    </Menu.Item>
                    <Menu.Item leftSection={<IconTrash size={14} />} color="red">
                      Delete Project
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>

              <Text size="sm" c="dimmed" mb="md" className="line-clamp-2">
                {project.description}
              </Text>

              <Stack gap="sm">
                <Group justify="space-between">
                  <Text size="sm" fw={500}>Client:</Text>
                  <Text size="sm">{project.client.name}</Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Status:</Text>
                  <Badge color={getStatusColor(project.status)} variant="light">
                    {project.status.replace('_', ' ')}
                  </Badge>
                </Group>

                <div>
                  <Group justify="space-between" mb="xs">
                    <Text size="sm" fw={500}>Progress:</Text>
                    <Text size="sm">{project.completionPercentage}%</Text>
                  </Group>
                  <Progress value={project.completionPercentage} size="sm" />
                </div>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Budget:</Text>
                  <Text size="sm">{formatCurrency(project.estimatedHours * project.hourlyRate)}</Text>
                </Group>

                <Group justify="space-between">
                  <Text size="sm" fw={500}>Team:</Text>
                  <Avatar.Group spacing="xs">
                    {project.assignedUsers.slice(0, 3).map((user) => (
                      <Tooltip key={user.id} label={`${user.firstName} ${user.lastName}`}>
                        <Avatar size="sm" radius="xl">
                          {user.firstName[0]}{user.lastName[0]}
                        </Avatar>
                      </Tooltip>
                    ))}
                    {project.assignedUsers.length > 3 && (
                      <Avatar size="sm" radius="xl">
                        +{project.assignedUsers.length - 3}
                      </Avatar>
                    )}
                  </Avatar.Group>
                </Group>

                <Group justify="space-between">
                  <Group gap="xs">
                    <IconCalendar size={14} />
                    <Text size="xs" c="dimmed">
                      Due: {project.endDate?.toLocaleDateString() || 'TBD'}
                    </Text>
                  </Group>
                  <Group gap="xs">
                    <IconClock size={14} />
                    <Text size="xs" c="dimmed">
                      {project.actualHours}h / {project.estimatedHours}h
                    </Text>
                  </Group>
                </Group>
              </Stack>
            </Card>
          </Grid.Col>
        ))}
      </Grid>

      {/* Project Details Modal */}
      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={selectedProject ? `${selectedProject.name} - Details` : 'Project Details'}
        size="xl"
      >
        {selectedProject && (
          <Stack gap="md">
            <Group justify="space-between">
              <div>
                <Text size="lg" fw={600}>{selectedProject.name}</Text>
                <Text size="sm" c="dimmed">{selectedProject.client.name}</Text>
              </div>
              <Badge color={getStatusColor(selectedProject.status)} size="lg">
                {selectedProject.status.replace('_', ' ')}
              </Badge>
            </Group>

            <Text>{selectedProject.description}</Text>

            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Start Date:</Text>
                <Text size="sm">{selectedProject.startDate.toLocaleDateString()}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>End Date:</Text>
                <Text size="sm">{selectedProject.endDate?.toLocaleDateString() || 'TBD'}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Estimated Hours:</Text>
                <Text size="sm">{selectedProject.estimatedHours}h</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Actual Hours:</Text>
                <Text size="sm">{selectedProject.actualHours}h</Text>
              </Grid.Col>
            </Grid>

            <div>
              <Group justify="space-between" mb="md">
                <Text size="lg" fw={600}>Milestones</Text>
                <Button size="xs" leftSection={<IconPlus size={14} />}>
                  Add Milestone
                </Button>
              </Group>
              
              <Stack gap="sm">
                {selectedProject.milestones.map((milestone) => (
                  <Card key={milestone.id} withBorder padding="sm">
                    <Group justify="space-between" mb="xs">
                      <Group>
                        <ActionIcon
                          size="sm"
                          color={getMilestoneStatusColor(milestone.status)}
                          variant="light"
                        >
                          {milestone.status === 'completed' ? (
                            <IconCheck size={14} />
                          ) : milestone.status === 'overdue' ? (
                            <IconAlertTriangle size={14} />
                          ) : (
                            <IconTarget size={14} />
                          )}
                        </ActionIcon>
                        <div>
                          <Text size="sm" fw={500}>{milestone.title}</Text>
                          <Text size="xs" c="dimmed">{milestone.description}</Text>
                        </div>
                      </Group>
                      <Badge color={getMilestoneStatusColor(milestone.status)} size="sm">
                        {milestone.status.replace('_', ' ')}
                      </Badge>
                    </Group>
                    
                    <Group justify="space-between">
                      <Text size="xs" c="dimmed">
                        Due: {milestone.dueDate.toLocaleDateString()}
                      </Text>
                      {milestone.completedDate && (
                        <Text size="xs" c="green">
                          Completed: {milestone.completedDate.toLocaleDateString()}
                        </Text>
                      )}
                    </Group>
                  </Card>
                ))}
              </Stack>
            </div>
          </Stack>
        )}
      </Modal>
    </>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Text, 
  Group, 
  Stack,
  Badge,
  Button,
  Select,
  Grid,
  Progress,
  Avatar,
  Tooltip,
  ActionIcon,
  Modal,
  MultiSelect,
  NumberInput,
  Table
} from '@mantine/core';
import { 
  IconUsers,
  IconPlus,
  IconEdit,
  IconTrash,
  IconClock,
  IconTarget,
  IconAlertTriangle
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import type { Project, Client, User } from '@/lib/sample-data/types';

interface ProjectResource extends Project {
  client: Client;
  assignedUsers: User[];
  totalAllocatedHours: number;
  utilizationRate: number;
  isOverallocated: boolean;
}

interface ResourceAllocation {
  id: string;
  projectId: string;
  userId: string;
  allocatedHours: number;
  role: string;
  startDate: Date;
  endDate?: Date;
}

export function ProjectResourceAllocation() {
  const [projects, setProjects] = useState<ProjectResource[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [allocations, setAllocations] = useState<ResourceAllocation[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectResource | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [viewMode, setViewMode] = useState<'projects' | 'resources'>('projects');

  useEffect(() => {
    const sampleData = generateAllSampleData();
    const bookkeepers = sampleData.users.filter(u => u.role === 'bookkeeper' || u.role === 'manager');
    
    // Generate resource allocations
    const resourceAllocations: ResourceAllocation[] = [];
    
    const projectResources: ProjectResource[] = sampleData.projects.map(project => {
      const client = sampleData.clients.find(c => c.id === project.clientId)!;
      
      // Assign 1-3 users to each project
      const numUsers = Math.floor(Math.random() * 3) + 1;
      const assignedUsers = bookkeepers
        .sort(() => 0.5 - Math.random())
        .slice(0, numUsers);
      
      let totalAllocatedHours = 0;
      
      // Create allocations for each assigned user
      assignedUsers.forEach((user, index) => {
        const allocatedHours = Math.floor(project.estimatedHours / numUsers) + 
          (index === 0 ? project.estimatedHours % numUsers : 0);
        
        const allocation: ResourceAllocation = {
          id: `${project.id}-${user.id}`,
          projectId: project.id,
          userId: user.id,
          allocatedHours,
          role: index === 0 ? 'Lead' : 'Team Member',
          startDate: project.startDate,
          endDate: project.endDate
        };
        
        resourceAllocations.push(allocation);
        totalAllocatedHours += allocatedHours;
      });
      
      const utilizationRate = project.estimatedHours > 0 
        ? (project.actualHours / project.estimatedHours) * 100 
        : 0;
      
      const isOverallocated = totalAllocatedHours > project.estimatedHours * 1.2;

      return {
        ...project,
        client,
        assignedUsers,
        totalAllocatedHours,
        utilizationRate,
        isOverallocated
      };
    });

    setProjects(projectResources);
    setUsers(bookkeepers);
    setAllocations(resourceAllocations);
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

  const getUserWorkload = (userId: string) => {
    const userAllocations = allocations.filter(a => a.userId === userId);
    const totalHours = userAllocations.reduce((sum, a) => sum + a.allocatedHours, 0);
    const activeProjects = userAllocations.filter(a => {
      const project = projects.find(p => p.id === a.projectId);
      return project?.status === 'active';
    }).length;
    
    return { totalHours, activeProjects };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Resource Allocation Controls */}
      <Card withBorder padding="md">
        <Group justify="space-between">
          <Group>
            <Select
              value={viewMode}
              onChange={(value) => setViewMode(value as 'projects' | 'resources')}
              data={[
                { value: 'projects', label: 'By Projects' },
                { value: 'resources', label: 'By Resources' }
              ]}
              size="sm"
            />
          </Group>

          <Group>
            <Button 
              size="sm" 
              leftSection={<IconPlus size={14} />}
            >
              Assign Resources
            </Button>
            <Button 
              size="sm" 
              variant="light"
              leftSection={<IconUsers size={14} />}
            >
              Manage Team
            </Button>
          </Group>
        </Group>
      </Card>     
 {/* Projects View */}
      {viewMode === 'projects' && (
        <Grid>
          {projects.map((project) => (
            <Grid.Col key={project.id} span={{ base: 12, md: 6, lg: 4 }}>
              <Card shadow="sm" padding="lg" radius="md" withBorder className="h-full">
                <Group justify="space-between" mb="xs">
                  <Text fw={500} size="lg" className="truncate">
                    {project.name}
                  </Text>
                  {project.isOverallocated && (
                    <Tooltip label="Over-allocated resources">
                      <ActionIcon color="red" variant="light" size="sm">
                        <IconAlertTriangle size={14} />
                      </ActionIcon>
                    </Tooltip>
                  )}
                </Group>

                <Text size="sm" c="dimmed" mb="md">
                  {project.client.name}
                </Text>

                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>Status:</Text>
                    <Badge color={getStatusColor(project.status)} variant="light">
                      {project.status.replace('_', ' ')}
                    </Badge>
                  </Group>

                  <Group justify="space-between">
                    <Text size="sm" fw={500}>Budget:</Text>
                    <Text size="sm">{formatCurrency(project.estimatedHours * project.hourlyRate)}</Text>
                  </Group>

                  <div>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm" fw={500}>Resource Utilization:</Text>
                      <Text size="sm">{project.utilizationRate.toFixed(0)}%</Text>
                    </Group>
                    <Progress 
                      value={project.utilizationRate} 
                      size="sm" 
                      color={project.utilizationRate > 100 ? 'red' : 'blue'}
                    />
                  </div>

                  <Group justify="space-between">
                    <Text size="sm" fw={500}>Allocated Hours:</Text>
                    <Text size="sm" c={project.isOverallocated ? 'red' : undefined}>
                      {project.totalAllocatedHours}h / {project.estimatedHours}h
                    </Text>
                  </Group>

                  <div>
                    <Text size="sm" fw={500} mb="xs">Assigned Team:</Text>
                    <Stack gap="xs">
                      {project.assignedUsers.map((user) => {
                        const allocation = allocations.find(a => 
                          a.projectId === project.id && a.userId === user.id
                        );
                        return (
                          <Group key={user.id} justify="space-between">
                            <Group gap="xs">
                              <Avatar size="sm" radius="xl">
                                {user.firstName[0]}{user.lastName[0]}
                              </Avatar>
                              <div>
                                <Text size="xs">{user.firstName} {user.lastName}</Text>
                                <Text size="xs" c="dimmed">{allocation?.role}</Text>
                              </div>
                            </Group>
                            <Text size="xs" c="dimmed">
                              {allocation?.allocatedHours}h
                            </Text>
                          </Group>
                        );
                      })}
                    </Stack>
                  </div>

                  <Button 
                    size="xs" 
                    variant="light"
                    onClick={() => {
                      setSelectedProject(project);
                      setModalOpened(true);
                    }}
                  >
                    Manage Resources
                  </Button>
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      )}

      {/* Resources View */}
      {viewMode === 'resources' && (
        <Card withBorder>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Team Member</Table.Th>
                <Table.Th>Role</Table.Th>
                <Table.Th>Active Projects</Table.Th>
                <Table.Th>Total Allocated Hours</Table.Th>
                <Table.Th>Workload Status</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {users.map((user) => {
                const workload = getUserWorkload(user.id);
                const isOverloaded = workload.totalHours > 160; // 4 weeks * 40 hours
                
                return (
                  <Table.Tr key={user.id}>
                    <Table.Td>
                      <Group>
                        <Avatar size="sm" radius="xl">
                          {user.firstName[0]}{user.lastName[0]}
                        </Avatar>
                        <div>
                          <Text size="sm" fw={500}>
                            {user.firstName} {user.lastName}
                          </Text>
                          <Text size="xs" c="dimmed">{user.email}</Text>
                        </div>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="blue">
                        {user.role.replace('_', ' ')}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{workload.activeProjects}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c={isOverloaded ? 'red' : undefined}>
                        {workload.totalHours}h
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge 
                        color={isOverloaded ? 'red' : workload.totalHours > 120 ? 'yellow' : 'green'}
                        variant="light"
                      >
                        {isOverloaded ? 'Overloaded' : workload.totalHours > 120 ? 'High' : 'Normal'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon size="sm" variant="light">
                          <IconEdit size={14} />
                        </ActionIcon>
                        <ActionIcon size="sm" variant="light" color="red">
                          <IconTrash size={14} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Card>
      )}

      {/* Resource Management Modal */}
      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={selectedProject ? `Manage Resources - ${selectedProject.name}` : 'Manage Resources'}
        size="lg"
      >
        {selectedProject && (
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              Adjust resource allocation for {selectedProject.name}
            </Text>

            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Estimated Hours:</Text>
                <Text size="sm">{selectedProject.estimatedHours}h</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" fw={500}>Currently Allocated:</Text>
                <Text size="sm" c={selectedProject.isOverallocated ? 'red' : undefined}>
                  {selectedProject.totalAllocatedHours}h
                </Text>
              </Grid.Col>
            </Grid>

            <div>
              <Text size="sm" fw={500} mb="md">Current Assignments:</Text>
              <Stack gap="sm">
                {selectedProject.assignedUsers.map((user) => {
                  const allocation = allocations.find(a => 
                    a.projectId === selectedProject.id && a.userId === user.id
                  );
                  return (
                    <Group key={user.id} justify="space-between">
                      <Group>
                        <Avatar size="sm" radius="xl">
                          {user.firstName[0]}{user.lastName[0]}
                        </Avatar>
                        <div>
                          <Text size="sm">{user.firstName} {user.lastName}</Text>
                          <Text size="xs" c="dimmed">{allocation?.role}</Text>
                        </div>
                      </Group>
                      <Group>
                        <NumberInput
                          size="xs"
                          value={allocation?.allocatedHours || 0}
                          min={0}
                          max={200}
                          w={80}
                        />
                        <ActionIcon size="sm" color="red" variant="light">
                          <IconTrash size={14} />
                        </ActionIcon>
                      </Group>
                    </Group>
                  );
                })}
              </Stack>
            </div>

            <Group justify="space-between">
              <Button variant="light" leftSection={<IconPlus size={14} />}>
                Add Team Member
              </Button>
              <Group>
                <Button variant="outline" onClick={() => setModalOpened(false)}>
                  Cancel
                </Button>
                <Button>Save Changes</Button>
              </Group>
            </Group>
          </Stack>
        )}
      </Modal>
    </div>
  );
}
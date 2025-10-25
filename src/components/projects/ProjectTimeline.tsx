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
  Tooltip,
  ActionIcon,
  ScrollArea
} from '@mantine/core';
import { 
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
  IconFilter,
  IconDownload
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import type { Project, Client } from '@/lib/sample-data/types';

interface TimelineProject extends Project {
  client: Client;
  startPosition: number;
  duration: number;
  progress: number;
}

export function ProjectTimeline() {
  const [projects, setProjects] = useState<TimelineProject[]>([]);
  const [viewMode, setViewMode] = useState<'month' | 'quarter' | 'year'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const sampleData = generateAllSampleData();
    
    // Calculate timeline positions for projects
    const timelineProjects: TimelineProject[] = sampleData.projects.map(project => {
      const client = sampleData.clients.find(c => c.id === project.clientId)!;
      
      // Calculate position and duration for timeline visualization
      const startPosition = Math.max(0, 
        (project.startDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      const endDate = project.endDate || new Date(project.startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      const duration = (endDate.getTime() - project.startDate.getTime()) / (1000 * 60 * 60 * 24);
      
      // Calculate progress based on actual vs estimated hours
      const progress = project.estimatedHours > 0 
        ? Math.min(100, (project.actualHours / project.estimatedHours) * 100)
        : 0;

      return {
        ...project,
        client,
        startPosition,
        duration,
        progress
      };
    });

    setProjects(timelineProjects);
  }, [currentDate]);

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active': return 'blue';
      case 'completed': return 'green';
      case 'on_hold': return 'yellow';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  const filteredProjects = projects.filter(project => 
    statusFilter === 'all' || project.status === statusFilter
  );

  const getDaysInView = () => {
    switch (viewMode) {
      case 'month': return 30;
      case 'quarter': return 90;
      case 'year': return 365;
      default: return 30;
    }
  };

  const generateTimelineHeaders = () => {
    const days = getDaysInView();
    const headers = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date(currentDate.getTime() + i * 24 * 60 * 60 * 1000);
      headers.push(date);
    }
    
    return headers;
  };

  const navigateTimeline = (direction: 'prev' | 'next') => {
    const days = getDaysInView();
    const offset = direction === 'next' ? days : -days;
    setCurrentDate(new Date(currentDate.getTime() + offset * 24 * 60 * 60 * 1000));
  };

  return (
    <div className="space-y-6">
      {/* Timeline Controls */}
      <Card withBorder padding="md">
        <Group justify="space-between">
          <Group>
            <ActionIcon 
              variant="light" 
              onClick={() => navigateTimeline('prev')}
            >
              <IconChevronLeft size={16} />
            </ActionIcon>
            
            <Text fw={500}>
              {currentDate.toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric' 
              })}
            </Text>
            
            <ActionIcon 
              variant="light" 
              onClick={() => navigateTimeline('next')}
            >
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>

          <Group>
            <Select
              value={viewMode}
              onChange={(value) => setViewMode(value as 'month' | 'quarter' | 'year')}
              data={[
                { value: 'month', label: 'Month View' },
                { value: 'quarter', label: 'Quarter View' },
                { value: 'year', label: 'Year View' }
              ]}
              size="sm"
            />
            
            <Select
              value={statusFilter}
              onChange={(value) => setStatusFilter(value || 'all')}
              data={[
                { value: 'all', label: 'All Projects' },
                { value: 'active', label: 'Active' },
                { value: 'completed', label: 'Completed' },
                { value: 'on_hold', label: 'On Hold' },
                { value: 'cancelled', label: 'Cancelled' }
              ]}
              size="sm"
              leftSection={<IconFilter size={14} />}
            />
            
            <Button 
              size="sm" 
              variant="light"
              leftSection={<IconDownload size={14} />}
            >
              Export
            </Button>
          </Group>
        </Group>
      </Card> 
     {/* Gantt Chart */}
      <Card withBorder>
        <ScrollArea>
          <div className="min-w-[800px]">
            {/* Timeline Header */}
            <div className="border-b border-gray-200 pb-2 mb-4">
              <Grid>
                <Grid.Col span={3}>
                  <Text fw={600} size="sm">Project</Text>
                </Grid.Col>
                <Grid.Col span={9}>
                  <div className="flex">
                    {generateTimelineHeaders().map((date, index) => (
                      <div 
                        key={index} 
                        className="flex-1 text-center border-l border-gray-100 px-1"
                      >
                        <Text size="xs" c="dimmed">
                          {viewMode === 'month' 
                            ? date.getDate()
                            : viewMode === 'quarter'
                            ? `${date.getMonth() + 1}/${date.getDate()}`
                            : `${date.getMonth() + 1}/${date.getDate()}`
                          }
                        </Text>
                      </div>
                    ))}
                  </div>
                </Grid.Col>
              </Grid>
            </div>

            {/* Project Rows */}
            <Stack gap="sm">
              {filteredProjects.map((project) => (
                <div key={project.id} className="border-b border-gray-50 pb-2">
                  <Grid align="center">
                    <Grid.Col span={3}>
                      <div>
                        <Text size="sm" fw={500} className="truncate">
                          {project.name}
                        </Text>
                        <Text size="xs" c="dimmed" className="truncate">
                          {project.client.name}
                        </Text>
                        <Badge 
                          size="xs" 
                          color={getStatusColor(project.status)}
                          variant="light"
                        >
                          {project.status}
                        </Badge>
                      </div>
                    </Grid.Col>
                    <Grid.Col span={9}>
                      <div className="relative h-8 bg-gray-50 rounded">
                        {/* Project Bar */}
                        <Tooltip
                          label={`${project.name} - ${project.progress.toFixed(0)}% complete`}
                        >
                          <div
                            className={`absolute h-6 top-1 rounded bg-${getStatusColor(project.status)}-500 opacity-80`}
                            style={{
                              left: `${Math.max(0, (project.startPosition / getDaysInView()) * 100)}%`,
                              width: `${Math.min(100, (project.duration / getDaysInView()) * 100)}%`,
                            }}
                          >
                            {/* Progress indicator */}
                            <div
                              className="h-full bg-white bg-opacity-30 rounded"
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </Tooltip>
                      </div>
                    </Grid.Col>
                  </Grid>
                </div>
              ))}
            </Stack>
          </div>
        </ScrollArea>
      </Card>

      {/* Project Summary */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder padding="md">
            <Text fw={600} mb="md">Project Statistics</Text>
            <Stack gap="sm">
              <Group justify="space-between">
                <Text size="sm">Total Projects:</Text>
                <Text size="sm" fw={500}>{filteredProjects.length}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Active Projects:</Text>
                <Text size="sm" fw={500}>
                  {filteredProjects.filter(p => p.status === 'active').length}
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Completed Projects:</Text>
                <Text size="sm" fw={500}>
                  {filteredProjects.filter(p => p.status === 'completed').length}
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Average Progress:</Text>
                <Text size="sm" fw={500}>
                  {filteredProjects.length > 0 
                    ? Math.round(filteredProjects.reduce((sum, p) => sum + p.progress, 0) / filteredProjects.length)
                    : 0
                  }%
                </Text>
              </Group>
            </Stack>
          </Card>
        </Grid.Col>
        
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder padding="md">
            <Text fw={600} mb="md">Timeline Overview</Text>
            <Stack gap="sm">
              <Group justify="space-between">
                <Text size="sm">View Period:</Text>
                <Text size="sm" fw={500}>{getDaysInView()} days</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Projects in View:</Text>
                <Text size="sm" fw={500}>
                  {filteredProjects.filter(p => 
                    p.startPosition < getDaysInView() && p.startPosition + p.duration > 0
                  ).length}
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm">Overdue Projects:</Text>
                <Text size="sm" fw={500} c="red">
                  {filteredProjects.filter(p => 
                    p.endDate && p.endDate < new Date() && p.status !== 'completed'
                  ).length}
                </Text>
              </Group>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </div>
  );
}
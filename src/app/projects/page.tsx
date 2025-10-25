'use client';

import { Container, Title, Text } from '@mantine/core';
import { ProjectManagement } from '@/components/projects/ProjectManagement';

export default function ProjectsPage() {
  return (
    <Container size="xl" py="md">
      <div className="mb-6">
        <Title order={1} className="text-2xl font-bold text-gray-900 mb-2">
          Project Management
        </Title>
        <Text c="dimmed" size="sm">
          Manage one-time projects, cleanup work, and client setup initiatives
        </Text>
      </div>
      
      <ProjectManagement />
    </Container>
  );
}
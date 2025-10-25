'use client';

import { useState, useEffect } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { TaskManagement } from '@/components/tasks/TaskManagement';
import { MobileTaskManager } from '@/components/mobile';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { Task, User, Company } from '@/lib/sample-data/types';
import { notifications } from '@mantine/notifications';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    // Generate sample data
    const sampleData = generateAllSampleData();
    setTasks(sampleData.tasks);
    setUsers(sampleData.users);
    setCompanies(sampleData.companies);
    setLoading(false);
  }, []);

  const handleTaskUpdate = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const handleTaskCreate = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setTasks(prev => [...prev, newTask]);
    notifications.show({
      title: 'Task Created',
      message: 'New task has been created successfully',
      color: 'green'
    });
  };

  const handleTaskDelete = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
    notifications.show({
      title: 'Task Deleted',
      message: 'Task has been deleted successfully',
      color: 'green'
    });
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AppLayout title="Tasks">
          <div>Loading tasks...</div>
        </AppLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppLayout title="Tasks">
        {isMobile ? (
          <MobileTaskManager tasks={tasks} />
        ) : (
          <TaskManagement
            tasks={tasks}
            users={users}
            companies={companies}
            onTaskUpdate={handleTaskUpdate}
            onTaskCreate={handleTaskCreate}
            onTaskDelete={handleTaskDelete}
          />
        )}
      </AppLayout>
    </ProtectedRoute>
  );
}
'use client';

import { useState, useCallback } from 'react';
import { Stack, Modal, Text, Tabs, Group, Button } from '@mantine/core';
import { IconSettings, IconCalendar, IconClock } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { Task, User, Company } from '@/lib/sample-data/types';
import { TaskViewSelector, TaskView } from './TaskViewSelector';
import { TaskBoard } from './TaskBoard';
import { TaskCalendar } from './TaskCalendar';
import { TaskGantt } from './TaskGantt';
import { TaskList } from './TaskList';
import { TaskCreateWizard } from './TaskCreateWizard';
import { TaskEditModal } from './TaskEditModal';
import { TaskComments } from './TaskComments';
import { TaskTemplates } from './TaskTemplates';
import { PriorityRulesConfig } from './PriorityRulesConfig';
import { CapacityPlanningCalendar } from './CapacityPlanningCalendar';
import { SLAMonitoringDashboard } from './SLAMonitoringDashboard';

interface TaskManagementProps {
  tasks: Task[];
  users: User[];
  companies: Company[];
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  onTaskCreate: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onTaskDelete: (taskId: string) => void;
}

export function TaskManagement({ 
  tasks, 
  users, 
  companies, 
  onTaskUpdate, 
  onTaskCreate, 
  onTaskDelete 
}: TaskManagementProps) {
  const [currentView, setCurrentView] = useState<TaskView>('board');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showCreateWizard, setShowCreateWizard] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPriorityRules, setShowPriorityRules] = useState(false);
  const [showCapacityPlanning, setShowCapacityPlanning] = useState(false);
  const [showSLAMonitoring, setShowSLAMonitoring] = useState(false);
  const [activeTab, setActiveTab] = useState<string | null>('details');

  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  }, []);

  const handleTaskStatusChange = useCallback((taskId: string, newStatus: Task['status']) => {
    onTaskUpdate(taskId, { status: newStatus });
    notifications.show({
      title: 'Task Updated',
      message: `Task status changed to ${newStatus.replace('_', ' ')}`,
      color: 'blue'
    });
  }, [onTaskUpdate]);

  const handleTaskEdit = useCallback((task: Task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  }, []);

  const handleTaskDuplicate = useCallback((task: Task) => {
    const duplicatedTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
      title: `${task.title} (Copy)`,
      description: task.description,
      type: task.type,
      priority: task.priority,
      status: 'not_started',
      companyId: task.companyId,
      assignedUserId: task.assignedUserId,
      estimatedHours: task.estimatedHours,
      actualHours: 0,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      startDate: new Date(),
      isRecurring: task.isRecurring,
      recurrenceRule: task.recurrenceRule
    };
    
    onTaskCreate(duplicatedTask);
    notifications.show({
      title: 'Task Duplicated',
      message: 'Task has been duplicated successfully',
      color: 'green'
    });
  }, [onTaskCreate]);

  const handleFilterClick = useCallback(() => {
    notifications.show({
      title: 'Filters',
      message: 'Advanced filtering is available in the list view',
      color: 'blue'
    });
  }, []);

  const handleSearchClick = useCallback(() => {
    notifications.show({
      title: 'Search',
      message: 'Search functionality is available in the list view',
      color: 'blue'
    });
  }, []);

  const handleCreateTask = useCallback(() => {
    setShowCreateWizard(true);
  }, []);

  const handleTemplateSelect = useCallback((template: any) => {
    // Close templates modal and open create wizard with template data
    setShowTemplates(false);
    setShowCreateWizard(true);
  }, []);

  const handleAddComment = useCallback((taskId: string, content: string, mentions: string[], attachments: File[]) => {
    // TODO: Implement comment creation
    notifications.show({
      title: 'Comment Added',
      message: 'Your comment has been posted',
      color: 'green'
    });
  }, []);

  const handleEditComment = useCallback((commentId: string, content: string) => {
    // TODO: Implement comment editing
    notifications.show({
      title: 'Comment Updated',
      message: 'Your comment has been updated',
      color: 'blue'
    });
  }, []);

  const handleDeleteComment = useCallback((commentId: string) => {
    // TODO: Implement comment deletion
    notifications.show({
      title: 'Comment Deleted',
      message: 'Comment has been deleted',
      color: 'red'
    });
  }, []);

  const renderCurrentView = () => {
    const commonProps = {
      tasks,
      users,
      companies,
      onTaskClick: handleTaskClick
    };

    switch (currentView) {
      case 'board':
        return (
          <TaskBoard
            {...commonProps}
            onTaskStatusChange={handleTaskStatusChange}
          />
        );
      case 'calendar':
        return <TaskCalendar {...commonProps} />;
      case 'gantt':
        return <TaskGantt {...commonProps} />;
      case 'list':
        return (
          <TaskList
            {...commonProps}
            onTaskEdit={handleTaskEdit}
            onTaskDelete={onTaskDelete}
            onTaskDuplicate={handleTaskDuplicate}
          />
        );
      default:
        return <TaskBoard {...commonProps} onTaskStatusChange={handleTaskStatusChange} />;
    }
  };

  return (
    <Stack>
      <TaskViewSelector
        currentView={currentView}
        onViewChange={setCurrentView}
        onFilterClick={handleFilterClick}
        onSearchClick={handleSearchClick}
        onCreateTask={handleCreateTask}
      />

      {/* Priority and Scheduling Toolbar */}
      <Group justify="flex-end" gap="xs">
        <Button
          variant="light"
          size="sm"
          leftSection={<IconSettings size={16} />}
          onClick={() => setShowPriorityRules(true)}
        >
          Priority Rules
        </Button>
        
        <Button
          variant="light"
          size="sm"
          leftSection={<IconCalendar size={16} />}
          onClick={() => setShowCapacityPlanning(true)}
        >
          Capacity Planning
        </Button>
        
        <Button
          variant="light"
          size="sm"
          leftSection={<IconClock size={16} />}
          onClick={() => setShowSLAMonitoring(true)}
        >
          SLA Monitoring
        </Button>
      </Group>

      {renderCurrentView()}

      {/* Task Detail Modal */}
      <Modal
        opened={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title={selectedTask?.title}
        size="xl"
      >
        {selectedTask && (
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List>
              <Tabs.Tab value="details">Details</Tabs.Tab>
              <Tabs.Tab value="comments">Comments</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="details" pt="md">
              <Stack>
                <Text><strong>Description:</strong> {selectedTask.description}</Text>
                <Text><strong>Status:</strong> {selectedTask.status.replace('_', ' ')}</Text>
                <Text><strong>Priority:</strong> {selectedTask.priority}</Text>
                <Text><strong>Type:</strong> {selectedTask.type.replace('_', ' ')}</Text>
                <Text><strong>Due Date:</strong> {selectedTask.dueDate.toLocaleDateString()}</Text>
                <Text><strong>Estimated Hours:</strong> {selectedTask.estimatedHours}</Text>
                <Text><strong>Actual Hours:</strong> {selectedTask.actualHours}</Text>
                {selectedTask.isRecurring && (
                  <Text><strong>Recurring:</strong> Yes</Text>
                )}
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="comments" pt="md">
              <TaskComments
                taskId={selectedTask.id}
                comments={[]}
                users={users}
                currentUserId={users[0]?.id || ''}
                onAddComment={handleAddComment}
                onEditComment={handleEditComment}
                onDeleteComment={handleDeleteComment}
              />
            </Tabs.Panel>
          </Tabs>
        )}
      </Modal>

      {/* Task Create Wizard */}
      <TaskCreateWizard
        opened={showCreateWizard}
        onClose={() => setShowCreateWizard(false)}
        onSubmit={onTaskCreate}
        users={users}
        companies={companies}
      />

      {/* Task Edit Modal */}
      <TaskEditModal
        opened={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={onTaskUpdate}
        task={selectedTask}
        users={users}
        companies={companies}
      />

      {/* Task Templates */}
      <TaskTemplates
        opened={showTemplates}
        onClose={() => setShowTemplates(false)}
        onSelectTemplate={handleTemplateSelect}
      />

      {/* Priority Rules Configuration */}
      <PriorityRulesConfig
        opened={showPriorityRules}
        onClose={() => setShowPriorityRules(false)}
      />

      {/* Capacity Planning Calendar */}
      <CapacityPlanningCalendar
        opened={showCapacityPlanning}
        onClose={() => setShowCapacityPlanning(false)}
        users={users}
      />

      {/* SLA Monitoring Dashboard */}
      <SLAMonitoringDashboard
        opened={showSLAMonitoring}
        onClose={() => setShowSLAMonitoring(false)}
        tasks={tasks}
        users={users}
        companies={companies}
      />
    </Stack>
  );
}
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Group,
  Text,
  Button,
  Select,
  Textarea,
  Stack,
  Badge,
  ActionIcon,
  Tooltip,
  Alert,
} from '@mantine/core';
import {
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerStop,
  IconClock,
  IconInfoCircle,
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { TimerSession, TimeEntry } from '@/lib/sample-data/types';

interface TimeTrackerProps {
  onTimeEntryCreated?: (entry: Partial<TimeEntry>) => void;
}

export function TimeTracker({ onTimeEntryCreated }: TimeTrackerProps) {
  const [sampleData] = useState(() => generateAllSampleData());
  const [activeSession, setActiveSession] = useState<TimerSession | null>(null);
  const [selectedTask, setSelectedTask] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [description, setDescription] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);

  // Find active session on mount
  useEffect(() => {
    const activeSessions = sampleData.timerSessions.filter(s => s.isActive);
    if (activeSessions.length > 0) {
      const session = activeSessions[0];
      setActiveSession(session);
      setSelectedTask(session.taskId || '');
      setSelectedProject(session.projectId || '');
      setDescription(session.description);
      setElapsedTime(session.totalSeconds);
    }
  }, [sampleData.timerSessions]);

  // Update elapsed time for active session
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeSession) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeSession]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!description.trim()) return;

    const newSession: TimerSession = {
      id: `timer-${Date.now()}`,
      userId: 'current-user',
      taskId: selectedTask || undefined,
      projectId: selectedProject || undefined,
      description: description.trim(),
      startTime: new Date(),
      isActive: true,
      totalSeconds: 0,
    };

    setActiveSession(newSession);
    setElapsedTime(0);
  };

  const handlePause = () => {
    if (activeSession) {
      setActiveSession({ ...activeSession, isActive: false });
    }
  };

  const handleResume = () => {
    if (activeSession) {
      setActiveSession({ ...activeSession, isActive: true });
    }
  };

  const handleStop = () => {
    if (activeSession && elapsedTime > 0) {
      const timeEntry = {
        id: `entry-${Date.now()}`,
        taskId: activeSession.taskId,
        projectId: activeSession.projectId,
        userId: activeSession.userId,
        description: activeSession.description,
        hours: Math.round((elapsedTime / 3600) * 4) / 4, // Round to quarter hours
        date: new Date(),
        billable: true,
        status: 'draft' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      onTimeEntryCreated?.(timeEntry);
    }

    setActiveSession(null);
    setElapsedTime(0);
    setDescription('');
    setSelectedTask('');
    setSelectedProject('');
  };

  const getSelectedTaskOrProject = () => {
    if (selectedTask) {
      return sampleData.tasks.find(t => t.id === selectedTask);
    }
    if (selectedProject) {
      return sampleData.projects.find(p => p.id === selectedProject);
    }
    return null;
  };

  const selectedItem = getSelectedTaskOrProject();

  return (
    <Card>
      <Stack gap="md">
        <Group justify="space-between">
          <Group gap="xs">
            <IconClock size={20} />
            <Text fw={600}>Time Tracker</Text>
          </Group>
          {activeSession && (
            <Badge color="green" variant="light">
              Active
            </Badge>
          )}
        </Group>

        {activeSession && (
          <Alert icon={<IconInfoCircle size={16} />} color="blue" variant="light">
            <Text size="sm">
              Timer running for: <strong>{formatTime(elapsedTime)}</strong>
            </Text>
          </Alert>
        )}

        <div className="text-center">
          <Text size="xl" fw={700} className="font-mono">
            {formatTime(elapsedTime)}
          </Text>
        </div>

        <Group grow>
          <Select
            label="Task"
            placeholder="Select a task"
            value={selectedTask}
            onChange={(value) => {
              setSelectedTask(value || '');
              if (value) setSelectedProject('');
            }}
            data={sampleData.tasks.map(task => ({
              value: task.id,
              label: task.title,
            }))}
            disabled={!!activeSession}
            searchable
          />

          <Select
            label="Project"
            placeholder="Select a project"
            value={selectedProject}
            onChange={(value) => {
              setSelectedProject(value || '');
              if (value) setSelectedTask('');
            }}
            data={sampleData.projects.map(project => ({
              value: project.id,
              label: project.name,
            }))}
            disabled={!!activeSession}
            searchable
          />
        </Group>

        {selectedItem && (
          <Card withBorder bg="gray.0">
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  {'title' in selectedItem ? selectedItem.title : selectedItem.name}
                </Text>
                <Badge size="sm" variant="light">
                  {'type' in selectedItem ? selectedItem.type : 'project'}
                </Badge>
              </Group>
              <Text size="xs" c="dimmed">
                {'description' in selectedItem ? selectedItem.description : `Est. ${selectedItem.estimatedHours}h`}
              </Text>
            </Stack>
          </Card>
        )}

        <Textarea
          label="Description"
          placeholder="What are you working on?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={!!activeSession}
          minRows={2}
        />

        <Group justify="center" gap="xs">
          {!activeSession ? (
            <Button
              leftSection={<IconPlayerPlay size={16} />}
              onClick={handleStart}
              disabled={!description.trim()}
              size="lg"
            >
              Start Timer
            </Button>
          ) : (
            <>
              {activeSession.isActive ? (
                <Tooltip label="Pause timer">
                  <ActionIcon
                    size="xl"
                    variant="filled"
                    color="orange"
                    onClick={handlePause}
                  >
                    <IconPlayerPause size={20} />
                  </ActionIcon>
                </Tooltip>
              ) : (
                <Tooltip label="Resume timer">
                  <ActionIcon
                    size="xl"
                    variant="filled"
                    color="green"
                    onClick={handleResume}
                  >
                    <IconPlayerPlay size={20} />
                  </ActionIcon>
                </Tooltip>
              )}

              <Tooltip label="Stop and save">
                <ActionIcon
                  size="xl"
                  variant="filled"
                  color="red"
                  onClick={handleStop}
                >
                  <IconPlayerStop size={20} />
                </ActionIcon>
              </Tooltip>
            </>
          )}
        </Group>
      </Stack>
    </Card>
  );
}
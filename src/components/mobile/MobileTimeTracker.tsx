'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Text, 
  Button, 
  Group, 
  Stack, 
  Select,
  ActionIcon,
  Badge,
  Progress,
  Modal,
  TextInput
} from '@mantine/core';
import { 
  IconPlayerPlay, 
  IconPlayerPause, 
  IconPlayerStop, 
  IconClock,
  IconPlus,
  IconEdit
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

interface TimeEntry {
  id: string;
  taskId?: string;
  taskTitle?: string;
  description: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
}

interface MobileTimeTrackerProps {
  tasks?: Array<{ id: string; title: string }>;
}

export function MobileTimeTracker({ tasks = [] }: MobileTimeTrackerProps) {
  const [isTracking, setIsTracking] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [entryModalOpened, { open: openEntryModal, close: closeEntryModal }] = useDisclosure();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isTracking && currentEntry) {
      interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - currentEntry.startTime.getTime()) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking, currentEntry]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = () => {
    const entry: TimeEntry = {
      id: Date.now().toString(),
      taskId: selectedTask || undefined,
      taskTitle: selectedTask ? tasks.find(t => t.id === selectedTask)?.title : undefined,
      description,
      startTime: new Date(),
      duration: 0
    };
    
    setCurrentEntry(entry);
    setIsTracking(true);
    setElapsedTime(0);
  };

  const handlePauseTimer = () => {
    setIsTracking(false);
  };

  const handleResumeTimer = () => {
    setIsTracking(true);
  };

  const handleStopTimer = () => {
    if (currentEntry) {
      const finalEntry = {
        ...currentEntry,
        endTime: new Date(),
        duration: elapsedTime
      };
      
      // Save the entry (implementation would go here)
      console.log('Saving time entry:', finalEntry);
    }
    
    setIsTracking(false);
    setCurrentEntry(null);
    setElapsedTime(0);
    setSelectedTask(null);
    setDescription('');
  };

  const getDailyProgress = () => {
    // Mock daily target of 8 hours (28800 seconds)
    const dailyTarget = 28800;
    const todayTotal = 14400; // Mock 4 hours completed
    return (todayTotal / dailyTarget) * 100;
  };

  return (
    <>
      <div className="space-y-4">
        {/* Current Timer Display */}
        <Card padding="lg" className="bg-gradient-to-br from-blue-50 to-indigo-100">
          <Stack gap="md" align="center">
            <div className="text-center">
              <Text size="xs" c="dimmed" className="uppercase tracking-wide">
                {isTracking ? 'Timer Running' : currentEntry ? 'Timer Paused' : 'Ready to Track'}
              </Text>
              <Text size="3xl" fw={700} className="font-mono">
                {formatTime(elapsedTime)}
              </Text>
            </div>

            {currentEntry && (
              <div className="text-center w-full">
                <Text size="sm" fw={500}>
                  {currentEntry.taskTitle || 'General Time'}
                </Text>
                {currentEntry.description && (
                  <Text size="xs" c="dimmed">
                    {currentEntry.description}
                  </Text>
                )}
              </div>
            )}

            <Group gap="sm">
              {!currentEntry ? (
                <Button 
                  leftSection={<IconPlayerPlay size={16} />}
                  onClick={openEntryModal}
                  size="sm"
                >
                  Start Timer
                </Button>
              ) : (
                <>
                  {isTracking ? (
                    <ActionIcon 
                      size="lg" 
                      color="orange" 
                      variant="filled"
                      onClick={handlePauseTimer}
                    >
                      <IconPlayerPause size={20} />
                    </ActionIcon>
                  ) : (
                    <ActionIcon 
                      size="lg" 
                      color="green" 
                      variant="filled"
                      onClick={handleResumeTimer}
                    >
                      <IconPlayerPlay size={20} />
                    </ActionIcon>
                  )}
                  
                  <ActionIcon 
                    size="lg" 
                    color="red" 
                    variant="filled"
                    onClick={handleStopTimer}
                  >
                    <IconPlayerStop size={20} />
                  </ActionIcon>
                </>
              )}
            </Group>
          </Stack>
        </Card>      
  {/* Daily Progress */}
        <Card padding="md">
          <div className="space-y-3">
            <Group justify="space-between">
              <Text size="sm" fw={500}>Today's Progress</Text>
              <Badge variant="light" size="sm">
                4h / 8h
              </Badge>
            </Group>
            <Progress value={getDailyProgress()} size="sm" />
            <Text size="xs" c="dimmed">
              {Math.round(getDailyProgress())}% of daily target completed
            </Text>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card padding="md">
          <Stack gap="sm">
            <Text size="sm" fw={500}>Quick Start</Text>
            <div className="grid grid-cols-2 gap-2">
              {tasks.slice(0, 4).map((task) => (
                <Button
                  key={task.id}
                  variant="light"
                  size="xs"
                  className="h-auto p-2 text-left"
                  onClick={() => {
                    setSelectedTask(task.id);
                    setDescription(task.title);
                    handleStartTimer();
                  }}
                >
                  <div className="truncate">
                    <Text size="xs" fw={500} className="truncate">
                      {task.title}
                    </Text>
                  </div>
                </Button>
              ))}
            </div>
          </Stack>
        </Card>

        {/* Recent Entries */}
        <Card padding="md">
          <Stack gap="sm">
            <Group justify="space-between">
              <Text size="sm" fw={500}>Recent Entries</Text>
              <ActionIcon size="sm" variant="subtle">
                <IconPlus size={14} />
              </ActionIcon>
            </Group>
            
            <div className="space-y-2">
              {/* Mock recent entries */}
              {[
                { task: 'Client Reconciliation', time: '2h 30m', status: 'completed' },
                { task: 'Monthly Reports', time: '1h 45m', status: 'completed' },
                { task: 'Tax Preparation', time: '45m', status: 'in_progress' },
              ].map((entry, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <Text size="xs" fw={500}>{entry.task}</Text>
                    <Text size="xs" c="dimmed">{entry.time}</Text>
                  </div>
                  <Badge 
                    size="xs" 
                    color={entry.status === 'completed' ? 'green' : 'blue'}
                    variant="light"
                  >
                    {entry.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Stack>
        </Card>
      </div>

      {/* Start Timer Modal */}
      <Modal
        opened={entryModalOpened}
        onClose={closeEntryModal}
        title="Start Time Tracking"
        size="sm"
        centered
      >
        <Stack gap="md">
          <Select
            label="Task (Optional)"
            placeholder="Select a task"
            value={selectedTask}
            onChange={setSelectedTask}
            data={tasks.map(task => ({ value: task.id, label: task.title }))}
            clearable
          />
          
          <TextInput
            label="Description"
            placeholder="What are you working on?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          
          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" onClick={closeEntryModal}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                handleStartTimer();
                closeEntryModal();
              }}
              leftSection={<IconPlayerPlay size={16} />}
            >
              Start Timer
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
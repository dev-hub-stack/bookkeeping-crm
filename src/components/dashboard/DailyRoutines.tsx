'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Text,
  Stack,
  Group,
  Button,
  Textarea,
  Checkbox,
  Badge,
  Modal,
  NumberInput,
  Alert,
  Divider,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconSun,
  IconMoon,
  IconChecklist,
  IconClock,
  IconAlertCircle,
  IconCheck,
} from '@tabler/icons-react';
import { getCurrentHour, getTodayString, formatTime } from '@/lib/utils/date';
import { ClientOnly } from '@/components/common/ClientOnly';

interface DailyRoutineStatus {
  openingCompleted: boolean;
  closingCompleted: boolean;
  openingCompletedAt?: Date;
  closingCompletedAt?: Date;
}

interface OpeningRoutineData {
  brainDump: string;
  forgottenTasks: string;
  priorityDesignation: string;
  urgentItems: string;
  reschedulingNeeds: string;
  calendarReviewed: boolean;
  readyToStart: boolean;
}

interface ClosingRoutineData {
  incompleteTasks: string;
  incompleteReasons: string;
  backlogStatus: string;
  backlogPlans: string;
  creativeThoughts: string;
  helpRequests: string;
  timeEntryVerified: boolean;
  totalHoursToday: number;
}

export function DailyRoutines() {
  const [routineStatus, setRoutineStatus] = useState<DailyRoutineStatus>({
    openingCompleted: false,
    closingCompleted: false,
  });
  
  const [isClient, setIsClient] = useState(false);
  const [currentHour, setCurrentHour] = useState(0);
  
  const [openingOpened, { open: openOpening, close: closeOpening }] = useDisclosure(false);
  const [closingOpened, { open: openClosing, close: closeClosing }] = useDisclosure(false);
  
  const [openingData, setOpeningData] = useState<OpeningRoutineData>({
    brainDump: '',
    forgottenTasks: '',
    priorityDesignation: '',
    urgentItems: '',
    reschedulingNeeds: '',
    calendarReviewed: false,
    readyToStart: false,
  });
  
  const [closingData, setClosingData] = useState<ClosingRoutineData>({
    incompleteTasks: '',
    incompleteReasons: '',
    backlogStatus: '',
    backlogPlans: '',
    creativeThoughts: '',
    helpRequests: '',
    timeEntryVerified: false,
    totalHoursToday: 0,
  });

  useEffect(() => {
    // Set client-side flag and current time
    setIsClient(true);
    
    // Only set current hour after client hydration to avoid mismatch
    const updateCurrentHour = () => {
      setCurrentHour(getCurrentHour());
    };
    
    updateCurrentHour();
    
    // Load routine status from localStorage
    const saved = localStorage.getItem('dailyRoutineStatus');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Check if it's from today
      const today = getTodayString();
      const savedDate = parsed.openingCompletedAt ? new Date(parsed.openingCompletedAt).toDateString() : null;
      
      if (savedDate === today) {
        setRoutineStatus(parsed);
      } else {
        // Reset for new day
        localStorage.removeItem('dailyRoutineStatus');
      }
    }
  }, []);

  const handleOpeningSubmit = async () => {
    if (!openingData.calendarReviewed || !openingData.readyToStart) {
      notifications.show({
        title: 'Incomplete Routine',
        message: 'Please complete all required items before submitting.',
        color: 'red',
      });
      return;
    }

    const newStatus = {
      ...routineStatus,
      openingCompleted: true,
      openingCompletedAt: new Date(),
    };
    
    setRoutineStatus(newStatus);
    localStorage.setItem('dailyRoutineStatus', JSON.stringify(newStatus));
    
    // Here you would typically send the data to your backend
    console.log('Opening routine submitted:', openingData);
    
    notifications.show({
      title: 'Opening Routine Complete',
      message: 'Your opening routine has been submitted to your project manager.',
      color: 'green',
    });
    
    // Trigger custom event to notify other components
    window.dispatchEvent(new CustomEvent('openingRoutineCompleted'));
    
    closeOpening();
  };

  const handleClosingSubmit = async () => {
    if (!closingData.timeEntryVerified) {
      notifications.show({
        title: 'Time Entry Required',
        message: 'Please verify your time entries before completing the closing routine.',
        color: 'red',
      });
      return;
    }

    const newStatus = {
      ...routineStatus,
      closingCompleted: true,
      closingCompletedAt: new Date(),
    };
    
    setRoutineStatus(newStatus);
    localStorage.setItem('dailyRoutineStatus', JSON.stringify(newStatus));
    
    // Here you would typically send the data to your backend
    console.log('Closing routine submitted:', closingData);
    
    notifications.show({
      title: 'Closing Routine Complete',
      message: 'Your closing routine has been submitted. Have a great evening!',
      color: 'green',
    });
    
    closeClosing();
  };

  // Don't render time-sensitive content until client-side hydration
  if (!isClient) {
    return (
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Daily Routines
          </Text>
        </Group>
        <Stack gap="md">
          <Group justify="space-between" align="center">
            <Group gap="sm">
              <IconSun size={20} color="gray" />
              <div>
                <Text fw={500}>Opening Day Routine</Text>
                <Text size="sm" c="dimmed">Loading...</Text>
              </div>
            </Group>
            <Button variant="light" size="sm" disabled>
              Loading...
            </Button>
          </Group>
          <Divider />
          <Group justify="space-between" align="center">
            <Group gap="sm">
              <IconMoon size={20} color="gray" />
              <div>
                <Text fw={500}>Closing Day Routine</Text>
                <Text size="sm" c="dimmed">Loading...</Text>
              </div>
            </Group>
            <Button variant="light" size="sm" disabled>
              Loading...
            </Button>
          </Group>
        </Stack>
      </Card>
    );
  }

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Group justify="space-between" mb="md">
        <Text size="lg" fw={600}>
          Daily Routines
        </Text>
        <Group gap="xs">
          {routineStatus.openingCompleted && (
            <Badge color="green" variant="light" size="sm">
              Opening Complete
            </Badge>
          )}
          {routineStatus.closingCompleted && (
            <Badge color="blue" variant="light" size="sm">
              Closing Complete
            </Badge>
          )}
        </Group>
      </Group>

      <Stack gap="md">
        {/* Opening Routine */}
        <Group justify="space-between" align="center">
          <Group gap="sm">
            <IconSun size={20} color={routineStatus.openingCompleted ? 'green' : 'gray'} />
            <div>
              <Text fw={500}>Opening Day Routine</Text>
              <Text size="sm" c="dimmed">
                {routineStatus.openingCompleted 
                  ? `Completed at ${routineStatus.openingCompletedAt ? formatTime(routineStatus.openingCompletedAt) : ''}`
                  : 'Start your day with focus and clarity'
                }
              </Text>
            </div>
          </Group>
          <Button
            variant={routineStatus.openingCompleted ? "light" : "filled"}
            color={routineStatus.openingCompleted ? "green" : "blue"}
            size="sm"
            leftSection={routineStatus.openingCompleted ? <IconCheck size={16} /> : <IconChecklist size={16} />}
            onClick={openOpening}
            disabled={routineStatus.openingCompleted}
          >
            {routineStatus.openingCompleted ? 'Completed' : 'Start Opening'}
          </Button>
        </Group>

        <Divider />

        {/* Closing Routine */}
        <Group justify="space-between" align="center">
          <Group gap="sm">
            <ClientOnly fallback={<IconMoon size={20} color="gray" />}>
              <IconMoon size={20} color={routineStatus.closingCompleted ? 'green' : (currentHour >= 17) ? 'orange' : 'gray'} />
            </ClientOnly>
            <div>
              <Text fw={500}>Closing Day Routine</Text>
              <Text size="sm" c="dimmed">
                {routineStatus.closingCompleted 
                  ? `Completed at ${routineStatus.closingCompletedAt ? formatTime(routineStatus.closingCompletedAt) : ''}`
                  : 'Complete at end of day'
                }
                <ClientOnly>
                  {!routineStatus.closingCompleted && currentHour >= 17 && (
                    <span> - Ready to wrap up your day?</span>
                  )}
                </ClientOnly>
              </Text>
            </div>
          </Group>
          <ClientOnly 
            fallback={
              <Button
                variant="light"
                color="gray"
                size="sm"
                leftSection={<IconClock size={16} />}
                disabled
              >
                Available Later
              </Button>
            }
          >
            <Button
              variant={routineStatus.closingCompleted ? "light" : (currentHour >= 17) ? "filled" : "light"}
              color={routineStatus.closingCompleted ? "green" : (currentHour >= 17) ? "orange" : "gray"}
              size="sm"
              leftSection={routineStatus.closingCompleted ? <IconCheck size={16} /> : <IconClock size={16} />}
              onClick={openClosing}
              disabled={routineStatus.closingCompleted || currentHour < 12}
            >
              {routineStatus.closingCompleted 
                ? 'Completed' 
                : (currentHour >= 17 ? 'Start Closing' : 'Available Later')
              }
            </Button>
          </ClientOnly>
        </Group>

        {!routineStatus.openingCompleted && (
          <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light">
            Complete your opening routine to access your daily tasks and start your productive day.
          </Alert>
        )}
      </Stack>

      {/* Opening Routine Modal */}
      <Modal
        opened={openingOpened}
        onClose={closeOpening}
        title="Opening Day Routine"
        size="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Take a few minutes to organize your thoughts and plan your day. This information will be shared with your project manager.
          </Text>

          <Textarea
            label="Brain Dump"
            description="What's on your mind? Any thoughts, concerns, or ideas from yesterday or this morning?"
            placeholder="Write down anything that's occupying your mental space..."
            value={openingData.brainDump}
            onChange={(e) => setOpeningData({ ...openingData, brainDump: e.target.value })}
            minRows={3}
          />

          <Textarea
            label="Forgotten Tasks"
            description="Any tasks or items you remembered that might not be in the system?"
            placeholder="List any tasks you recalled that need to be added..."
            value={openingData.forgottenTasks}
            onChange={(e) => setOpeningData({ ...openingData, forgottenTasks: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Priority Designation"
            description="What are your top priorities for today?"
            placeholder="Identify your most important tasks for today..."
            value={openingData.priorityDesignation}
            onChange={(e) => setOpeningData({ ...openingData, priorityDesignation: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Urgent Items"
            description="Anything that needs immediate attention or has tight deadlines?"
            placeholder="List any urgent or time-sensitive items..."
            value={openingData.urgentItems}
            onChange={(e) => setOpeningData({ ...openingData, urgentItems: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Rescheduling Needs"
            description="Any tasks that need to be moved or rescheduled?"
            placeholder="Note any scheduling conflicts or changes needed..."
            value={openingData.reschedulingNeeds}
            onChange={(e) => setOpeningData({ ...openingData, reschedulingNeeds: e.target.value })}
            minRows={2}
          />

          <Checkbox
            label="I have reviewed my calendar for today"
            checked={openingData.calendarReviewed}
            onChange={(e) => setOpeningData({ ...openingData, calendarReviewed: e.target.checked })}
          />

          <Checkbox
            label="I am ready to start my productive day"
            checked={openingData.readyToStart}
            onChange={(e) => setOpeningData({ ...openingData, readyToStart: e.target.checked })}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="light" onClick={closeOpening}>
              Cancel
            </Button>
            <Button onClick={handleOpeningSubmit}>
              Complete Opening Routine
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* Closing Routine Modal */}
      <Modal
        opened={closingOpened}
        onClose={closeClosing}
        title="Closing Day Routine"
        size="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Reflect on your day and prepare for tomorrow. This information helps your project manager understand your workload and needs.
          </Text>

          <Textarea
            label="Incomplete Tasks"
            description="List any tasks you didn't complete today"
            placeholder="What tasks are still pending or in progress?"
            value={closingData.incompleteTasks}
            onChange={(e) => setClosingData({ ...closingData, incompleteTasks: e.target.value })}
            minRows={3}
          />

          <Textarea
            label="Reasons for Incomplete Tasks"
            description="Why weren't these tasks completed?"
            placeholder="Client delays, missing information, technical issues, etc."
            value={closingData.incompleteReasons}
            onChange={(e) => setClosingData({ ...closingData, incompleteReasons: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Backlog Status"
            description="How is your overall workload looking?"
            placeholder="Are you caught up, behind, or ahead of schedule?"
            value={closingData.backlogStatus}
            onChange={(e) => setClosingData({ ...closingData, backlogStatus: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Plans for Tomorrow"
            description="What are your priorities for tomorrow?"
            placeholder="What do you plan to focus on tomorrow?"
            value={closingData.backlogPlans}
            onChange={(e) => setClosingData({ ...closingData, backlogPlans: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Creative Thoughts & Suggestions"
            description="Any ideas for process improvements or client solutions?"
            placeholder="Share any insights or suggestions you have..."
            value={closingData.creativeThoughts}
            onChange={(e) => setClosingData({ ...closingData, creativeThoughts: e.target.value })}
            minRows={2}
          />

          <Textarea
            label="Help Requests"
            description="Do you need assistance with anything?"
            placeholder="Any support, training, or resources you need?"
            value={closingData.helpRequests}
            onChange={(e) => setClosingData({ ...closingData, helpRequests: e.target.value })}
            minRows={2}
          />

          <NumberInput
            label="Total Hours Worked Today"
            description="Enter your total hours for time entry verification"
            placeholder="8.0"
            value={closingData.totalHoursToday}
            onChange={(value) => setClosingData({ ...closingData, totalHoursToday: Number(value) || 0 })}
            min={0}
            max={24}
            step={0.25}
            decimalScale={2}
          />

          <Checkbox
            label="I have verified all my time entries for today are accurate and complete"
            checked={closingData.timeEntryVerified}
            onChange={(e) => setClosingData({ ...closingData, timeEntryVerified: e.target.checked })}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="light" onClick={closeClosing}>
              Cancel
            </Button>
            <Button onClick={handleClosingSubmit} color="orange">
              Complete Closing Routine
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Card>
  );
}
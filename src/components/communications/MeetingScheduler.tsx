'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  Button,
  Modal,
  TextInput,
  Textarea,
  Select,
  MultiSelect,
  Switch,
  Badge,
  ActionIcon,
  ScrollArea,
  Paper,
  Avatar,
  Divider,
  Grid,
  Tooltip,
  Menu,
  Alert,
  NumberInput,
  Box,
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import {
  IconCalendar,
  IconClock,
  IconUsers,
  IconVideo,
  IconPhone,
  IconMapPin,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconMail,
  IconDots,
  IconAlertCircle,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import { User, Client, Company } from '@/lib/sample-data/types';
import { generateUsers, generateClients, generateCompanies } from '@/lib/sample-data/generators';

interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  type: 'video' | 'phone' | 'in_person';
  location?: string;
  meetingUrl?: string;
  organizer: string;
  attendees: string[];
  clientId?: string;
  companyId?: string;
  isRecurring: boolean;
  recurrenceRule?: string;
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  reminders: number[]; // Minutes before meeting
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface MeetingSchedulerProps {
  className?: string;
}

export function MeetingScheduler({ className }: MeetingSchedulerProps) {
  const [users] = useState<User[]>(() => generateUsers(8));
  const [clients] = useState<Client[]>(() => generateClients(10));
  const [companies] = useState<Company[]>(() => generateCompanies(clients, 12));
  
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');

  // Form state
  const [meetingForm, setMeetingForm] = useState({
    title: '',
    description: '',
    startTime: new Date(),
    endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    type: 'video' as Meeting['type'],
    location: '',
    attendees: [] as string[],
    clientId: '',
    companyId: '',
    isRecurring: false,
    recurrenceRule: '',
    reminders: [15, 5] as number[],
  });

  // Sample meetings
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: '1',
      title: 'Monthly Review - Acme Corp',
      description: 'Review monthly financials and discuss Q1 planning',
      startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
      endTime: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3 hours from now
      type: 'video',
      meetingUrl: 'https://meet.google.com/abc-defg-hij',
      organizer: users[0].id,
      attendees: [users[1].id, clients[0].id],
      clientId: clients[0].id,
      companyId: companies[0].id,
      isRecurring: true,
      recurrenceRule: 'FREQ=MONTHLY;INTERVAL=1',
      status: 'confirmed',
      reminders: [15, 5],
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      title: 'Tax Preparation Consultation',
      description: 'Discuss tax preparation requirements and timeline',
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 45 * 60 * 1000), // 45 min meeting
      type: 'phone',
      organizer: users[2].id,
      attendees: [clients[1].id],
      clientId: clients[1].id,
      companyId: companies[1].id,
      isRecurring: false,
      status: 'scheduled',
      reminders: [30, 10],
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      id: '3',
      title: 'Team Standup',
      description: 'Daily team sync and task updates',
      startTime: new Date(Date.now() + 18 * 60 * 60 * 1000), // Tomorrow morning
      endTime: new Date(Date.now() + 18 * 60 * 60 * 1000 + 30 * 60 * 1000), // 30 min
      type: 'video',
      meetingUrl: 'https://zoom.us/j/123456789',
      organizer: users[0].id,
      attendees: users.filter(u => u.role === 'bookkeeper').map(u => u.id),
      isRecurring: true,
      recurrenceRule: 'FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR',
      status: 'confirmed',
      reminders: [5],
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  ]);

  const currentUser = users[0]; // Assume first user is current user

  const resetForm = () => {
    setMeetingForm({
      title: '',
      description: '',
      startTime: new Date(),
      endTime: new Date(Date.now() + 60 * 60 * 1000),
      type: 'video',
      location: '',
      attendees: [],
      clientId: '',
      companyId: '',
      isRecurring: false,
      recurrenceRule: '',
      reminders: [15, 5],
    });
  };

  const openMeetingModal = (meeting?: Meeting) => {
    if (meeting) {
      setEditingMeeting(meeting);
      setMeetingForm({
        title: meeting.title,
        description: meeting.description || '',
        startTime: meeting.startTime,
        endTime: meeting.endTime,
        type: meeting.type,
        location: meeting.location || '',
        attendees: meeting.attendees,
        clientId: meeting.clientId || '',
        companyId: meeting.companyId || '',
        isRecurring: meeting.isRecurring,
        recurrenceRule: meeting.recurrenceRule || '',
        reminders: meeting.reminders,
      });
    } else {
      setEditingMeeting(null);
      resetForm();
    }
    setShowMeetingModal(true);
  };

  const saveMeeting = () => {
    if (!meetingForm.title.trim()) return;

    const meetingData: Meeting = {
      id: editingMeeting?.id || Date.now().toString(),
      title: meetingForm.title,
      description: meetingForm.description,
      startTime: meetingForm.startTime,
      endTime: meetingForm.endTime,
      type: meetingForm.type,
      location: meetingForm.location,
      meetingUrl: meetingForm.type === 'video' ? 'https://meet.google.com/generated-link' : undefined,
      organizer: currentUser.id,
      attendees: meetingForm.attendees,
      clientId: meetingForm.clientId || undefined,
      companyId: meetingForm.companyId || undefined,
      isRecurring: meetingForm.isRecurring,
      recurrenceRule: meetingForm.isRecurring ? meetingForm.recurrenceRule : undefined,
      status: 'scheduled',
      reminders: meetingForm.reminders,
      createdAt: editingMeeting?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (editingMeeting) {
      setMeetings(prev => prev.map(m => m.id === editingMeeting.id ? meetingData : m));
    } else {
      setMeetings(prev => [...prev, meetingData]);
    }

    setShowMeetingModal(false);
    resetForm();
  };

  const deleteMeeting = (meetingId: string) => {
    setMeetings(prev => prev.filter(m => m.id !== meetingId));
  };

  const updateMeetingStatus = (meetingId: string, status: Meeting['status']) => {
    setMeetings(prev => prev.map(m => 
      m.id === meetingId ? { ...m, status, updatedAt: new Date() } : m
    ));
  };

  const getTypeIcon = (type: Meeting['type']) => {
    switch (type) {
      case 'video':
        return <IconVideo size={16} />;
      case 'phone':
        return <IconPhone size={16} />;
      case 'in_person':
        return <IconMapPin size={16} />;
      default:
        return <IconCalendar size={16} />;
    }
  };

  const getTypeColor = (type: Meeting['type']) => {
    switch (type) {
      case 'video':
        return 'blue';
      case 'phone':
        return 'green';
      case 'in_person':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const getStatusColor = (status: Meeting['status']) => {
    switch (status) {
      case 'confirmed':
        return 'green';
      case 'scheduled':
        return 'blue';
      case 'cancelled':
        return 'red';
      case 'completed':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDuration = (start: Date, end: Date) => {
    const diffInMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    const hours = Math.floor(diffInMinutes / 60);
    const minutes = diffInMinutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes > 0 ? `${minutes}m` : ''}`;
    }
    return `${minutes}m`;
  };

  const getUserById = (userId: string) => users.find(u => u.id === userId);
  const getClientById = (clientId: string) => clients.find(c => c.id === clientId);
  const getCompanyById = (companyId: string) => companies.find(c => c.id === companyId);

  // Filter meetings for current view
  const filteredMeetings = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    return meetings.filter(meeting => {
      const meetingDate = new Date(meeting.startTime);
      return meetingDate >= startOfDay && meetingDate <= endOfDay;
    }).sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }, [meetings, selectedDate]);

  const upcomingMeetings = meetings
    .filter(m => m.startTime > new Date() && m.status !== 'cancelled')
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
    .slice(0, 5);

  return (
    <Card withBorder className={className}>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Text fw={600} size="lg">Meeting Scheduler</Text>
            <Text size="sm" c="dimmed">
              Schedule and manage client meetings
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => openMeetingModal()}
          >
            Schedule Meeting
          </Button>
        </Group>

        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            {/* Calendar View */}
            <Card withBorder>
              <Group justify="space-between" mb="md">
                <Group>
                  <Select
                    value={viewMode}
                    onChange={(value) => setViewMode(value as 'day' | 'week' | 'month')}
                    data={[
                      { value: 'day', label: 'Day' },
                      { value: 'week', label: 'Week' },
                      { value: 'month', label: 'Month' },
                    ]}
                    w={100}
                  />
                  <Text fw={500}>
                    {selectedDate.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Text>
                </Group>
                <Group>
                  <ActionIcon
                    variant="light"
                    onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 24 * 60 * 60 * 1000))}
                  >
                    ←
                  </ActionIcon>
                  <Button
                    variant="light"
                    size="xs"
                    onClick={() => setSelectedDate(new Date())}
                  >
                    Today
                  </Button>
                  <ActionIcon
                    variant="light"
                    onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 24 * 60 * 60 * 1000))}
                  >
                    →
                  </ActionIcon>
                </Group>
              </Group>

              <ScrollArea h={400}>
                <Stack gap="xs">
                  {filteredMeetings.length === 0 ? (
                    <Paper p="xl" bg="gray.0">
                      <Stack align="center" gap="md">
                        <IconCalendar size={48} color="var(--mantine-color-gray-4)" />
                        <div style={{ textAlign: 'center' }}>
                          <Text fw={500} mb={4}>No meetings scheduled</Text>
                          <Text size="sm" c="dimmed">
                            Click "Schedule Meeting" to add a new meeting
                          </Text>
                        </div>
                      </Stack>
                    </Paper>
                  ) : (
                    filteredMeetings.map((meeting) => {
                      const client = meeting.clientId ? getClientById(meeting.clientId) : null;
                      const company = meeting.companyId ? getCompanyById(meeting.companyId) : null;
                      const organizer = getUserById(meeting.organizer);

                      return (
                        <Paper key={meeting.id} p="md" withBorder>
                          <Group justify="space-between" align="flex-start">
                            <Group align="flex-start" gap="sm" style={{ flex: 1 }}>
                              <Badge
                                color={getTypeColor(meeting.type)}
                                variant="light"
                                leftSection={getTypeIcon(meeting.type)}
                              >
                                {meeting.type.toUpperCase()}
                              </Badge>
                              
                              <Box style={{ flex: 1 }}>
                                <Group justify="space-between" mb={4}>
                                  <Text fw={500}>{meeting.title}</Text>
                                  <Badge
                                    size="xs"
                                    color={getStatusColor(meeting.status)}
                                    variant="light"
                                  >
                                    {meeting.status.toUpperCase()}
                                  </Badge>
                                </Group>
                                
                                <Group gap="xs" mb={8}>
                                  <Group gap={4}>
                                    <IconClock size={14} />
                                    <Text size="sm" c="dimmed">
                                      {formatDateTime(meeting.startTime)} - {formatDateTime(meeting.endTime)}
                                    </Text>
                                  </Group>
                                  <Text size="sm" c="dimmed">
                                    ({formatDuration(meeting.startTime, meeting.endTime)})
                                  </Text>
                                </Group>

                                {meeting.description && (
                                  <Text size="sm" c="dimmed" mb={8}>
                                    {meeting.description}
                                  </Text>
                                )}

                                <Group gap="xs">
                                  {client && (
                                    <Badge size="xs" variant="outline">
                                      {client.name}
                                    </Badge>
                                  )}
                                  {company && (
                                    <Badge size="xs" variant="outline">
                                      {company.name}
                                    </Badge>
                                  )}
                                  {meeting.isRecurring && (
                                    <Badge size="xs" color="purple" variant="light">
                                      Recurring
                                    </Badge>
                                  )}
                                </Group>

                                <Group gap="xs" mt={8}>
                                  <Group gap={4}>
                                    <IconUsers size={14} />
                                    <Text size="xs" c="dimmed">
                                      {meeting.attendees.length + 1} attendee{meeting.attendees.length !== 0 ? 's' : ''}
                                    </Text>
                                  </Group>
                                  {organizer && (
                                    <Text size="xs" c="dimmed">
                                      by {organizer.firstName} {organizer.lastName}
                                    </Text>
                                  )}
                                </Group>
                              </Box>
                            </Group>

                            <Menu shadow="md" width={200}>
                              <Menu.Target>
                                <ActionIcon variant="subtle" size="sm">
                                  <IconDots size={14} />
                                </ActionIcon>
                              </Menu.Target>
                              <Menu.Dropdown>
                                <Menu.Item
                                  leftSection={<IconEdit size={14} />}
                                  onClick={() => openMeetingModal(meeting)}
                                >
                                  Edit
                                </Menu.Item>
                                <Menu.Item
                                  leftSection={<IconCopy size={14} />}
                                  onClick={() => {
                                    const newMeeting = {
                                      ...meeting,
                                      id: Date.now().toString(),
                                      startTime: new Date(meeting.startTime.getTime() + 7 * 24 * 60 * 60 * 1000),
                                      endTime: new Date(meeting.endTime.getTime() + 7 * 24 * 60 * 60 * 1000),
                                      status: 'scheduled' as const,
                                    };
                                    setMeetings(prev => [...prev, newMeeting]);
                                  }}
                                >
                                  Duplicate
                                </Menu.Item>
                                {meeting.meetingUrl && (
                                  <Menu.Item
                                    leftSection={<IconVideo size={14} />}
                                    onClick={() => window.open(meeting.meetingUrl, '_blank')}
                                  >
                                    Join Meeting
                                  </Menu.Item>
                                )}
                                <Menu.Divider />
                                {meeting.status === 'scheduled' && (
                                  <Menu.Item
                                    leftSection={<IconCheck size={14} />}
                                    color="green"
                                    onClick={() => updateMeetingStatus(meeting.id, 'confirmed')}
                                  >
                                    Confirm
                                  </Menu.Item>
                                )}
                                {meeting.status !== 'cancelled' && (
                                  <Menu.Item
                                    leftSection={<IconX size={14} />}
                                    color="red"
                                    onClick={() => updateMeetingStatus(meeting.id, 'cancelled')}
                                  >
                                    Cancel
                                  </Menu.Item>
                                )}
                                <Menu.Item
                                  leftSection={<IconTrash size={14} />}
                                  color="red"
                                  onClick={() => deleteMeeting(meeting.id)}
                                >
                                  Delete
                                </Menu.Item>
                              </Menu.Dropdown>
                            </Menu>
                          </Group>
                        </Paper>
                      );
                    })
                  )}
                </Stack>
              </ScrollArea>
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            {/* Upcoming Meetings */}
            <Card withBorder>
              <Text fw={600} mb="md">Upcoming Meetings</Text>
              <ScrollArea h={400}>
                <Stack gap="xs">
                  {upcomingMeetings.map((meeting) => {
                    const client = meeting.clientId ? getClientById(meeting.clientId) : null;
                    const timeUntil = meeting.startTime.getTime() - Date.now();
                    const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
                    const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));

                    return (
                      <Paper key={meeting.id} p="sm" withBorder>
                        <Group justify="space-between" align="flex-start">
                          <div style={{ flex: 1 }}>
                            <Text size="sm" fw={500} mb={4}>
                              {meeting.title}
                            </Text>
                            <Text size="xs" c="dimmed" mb={4}>
                              {formatDateTime(meeting.startTime)}
                            </Text>
                            {client && (
                              <Badge size="xs" variant="outline">
                                {client.name}
                              </Badge>
                            )}
                            {timeUntil < 60 * 60 * 1000 && ( // Less than 1 hour
                              <Alert
                                icon={<IconAlertCircle size={14} />}
                                color="orange"
                                size="xs"
                                mt="xs"
                              >
                                Starting in {minutesUntil}m
                              </Alert>
                            )}
                          </div>
                          <Badge
                            size="xs"
                            color={getTypeColor(meeting.type)}
                            variant="light"
                          >
                            {meeting.type}
                          </Badge>
                        </Group>
                      </Paper>
                    );
                  })}
                  
                  {upcomingMeetings.length === 0 && (
                    <Text size="sm" c="dimmed" ta="center" py="xl">
                      No upcoming meetings
                    </Text>
                  )}
                </Stack>
              </ScrollArea>
            </Card>
          </Grid.Col>
        </Grid>

        {/* Meeting Modal */}
        <Modal
          opened={showMeetingModal}
          onClose={() => setShowMeetingModal(false)}
          title={editingMeeting ? 'Edit Meeting' : 'Schedule New Meeting'}
          size="lg"
        >
          <Stack gap="md">
            <TextInput
              label="Meeting Title"
              placeholder="e.g., Monthly Review - Client Name"
              value={meetingForm.title}
              onChange={(e) => setMeetingForm(prev => ({ ...prev, title: e.currentTarget.value }))}
              required
            />

            <Textarea
              label="Description"
              placeholder="Meeting agenda or notes"
              value={meetingForm.description}
              onChange={(e) => setMeetingForm(prev => ({ ...prev, description: e.currentTarget.value }))}
              minRows={2}
            />

            <Group grow>
              <DateTimePicker
                label="Start Time"
                value={meetingForm.startTime}
                onChange={(value) => {
                  if (value) {
                    setMeetingForm(prev => ({ 
                      ...prev, 
                      startTime: value,
                      endTime: new Date(value.getTime() + 60 * 60 * 1000) // Auto-adjust end time
                    }));
                  }
                }}
                required
              />
              <DateTimePicker
                label="End Time"
                value={meetingForm.endTime}
                onChange={(value) => value && setMeetingForm(prev => ({ ...prev, endTime: value }))}
                required
              />
            </Group>

            <Select
              label="Meeting Type"
              data={[
                { value: 'video', label: 'Video Call' },
                { value: 'phone', label: 'Phone Call' },
                { value: 'in_person', label: 'In Person' },
              ]}
              value={meetingForm.type}
              onChange={(value) => setMeetingForm(prev => ({ ...prev, type: value as Meeting['type'] }))}
              required
            />

            {meetingForm.type === 'in_person' && (
              <TextInput
                label="Location"
                placeholder="Meeting location"
                value={meetingForm.location}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, location: e.currentTarget.value }))}
              />
            )}

            <Group grow>
              <Select
                label="Client"
                placeholder="Select client"
                data={clients.map(client => ({
                  value: client.id,
                  label: client.name,
                }))}
                value={meetingForm.clientId}
                onChange={(value) => setMeetingForm(prev => ({ ...prev, clientId: value || '' }))}
                searchable
                clearable
              />
              <Select
                label="Company"
                placeholder="Select company"
                data={companies
                  .filter(company => !meetingForm.clientId || company.clientId === meetingForm.clientId)
                  .map(company => ({
                    value: company.id,
                    label: company.name,
                  }))}
                value={meetingForm.companyId}
                onChange={(value) => setMeetingForm(prev => ({ ...prev, companyId: value || '' }))}
                searchable
                clearable
                disabled={!meetingForm.clientId}
              />
            </Group>

            <MultiSelect
              label="Attendees"
              placeholder="Select team members"
              data={users.map(user => ({
                value: user.id,
                label: `${user.firstName} ${user.lastName}`,
              }))}
              value={meetingForm.attendees}
              onChange={(value) => setMeetingForm(prev => ({ ...prev, attendees: value }))}
              searchable
            />

            <Group>
              <Switch
                label="Recurring Meeting"
                checked={meetingForm.isRecurring}
                onChange={(e) => setMeetingForm(prev => ({ ...prev, isRecurring: e.currentTarget.checked }))}
              />
            </Group>

            {meetingForm.isRecurring && (
              <Select
                label="Recurrence"
                data={[
                  { value: 'FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR', label: 'Daily (Weekdays)' },
                  { value: 'FREQ=WEEKLY;INTERVAL=1', label: 'Weekly' },
                  { value: 'FREQ=WEEKLY;INTERVAL=2', label: 'Bi-weekly' },
                  { value: 'FREQ=MONTHLY;INTERVAL=1', label: 'Monthly' },
                  { value: 'FREQ=MONTHLY;INTERVAL=3', label: 'Quarterly' },
                ]}
                value={meetingForm.recurrenceRule}
                onChange={(value) => setMeetingForm(prev => ({ ...prev, recurrenceRule: value || '' }))}
              />
            )}

            <MultiSelect
              label="Reminders (minutes before)"
              data={[
                { value: '5', label: '5 minutes' },
                { value: '10', label: '10 minutes' },
                { value: '15', label: '15 minutes' },
                { value: '30', label: '30 minutes' },
                { value: '60', label: '1 hour' },
                { value: '1440', label: '1 day' },
              ]}
              value={meetingForm.reminders.map(r => r.toString())}
              onChange={(value) => setMeetingForm(prev => ({ 
                ...prev, 
                reminders: value.map(v => parseInt(v)) 
              }))}
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="light"
                onClick={() => setShowMeetingModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={saveMeeting}
                disabled={!meetingForm.title.trim()}
              >
                {editingMeeting ? 'Update Meeting' : 'Schedule Meeting'}
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Card>
  );
}
'use client';

import { useState } from 'react';
import {
  Card,
  Table,
  Group,
  Text,
  Button,
  Select,
  Badge,
  ActionIcon,
  Modal,
  TextInput,
  NumberInput,
  Switch,
  Stack,
  Alert,
  Pagination,
} from '@mantine/core';
import {
  IconEdit,
  IconTrash,
  IconCheck,
  IconX,
  IconClock,
  IconAlertCircle,
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import { TimeEntry } from '@/lib/sample-data/types';

interface TimesheetProps {
  userId?: string;
  showApprovalActions?: boolean;
}

export function Timesheet({ userId, showApprovalActions = false }: TimesheetProps) {
  const [sampleData] = useState(() => generateAllSampleData());
  const [selectedWeek, setSelectedWeek] = useState('current');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter time entries
  const filteredEntries = sampleData.timeEntries.filter(entry => {
    if (userId && entry.userId !== userId) return false;
    if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
    
    // Week filtering logic would go here
    return true;
  });

  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);

  const getTaskOrProjectName = (entry: TimeEntry) => {
    if (entry.taskId) {
      const task = sampleData.tasks.find(t => t.id === entry.taskId);
      return task?.title || 'Unknown Task';
    }
    if (entry.projectId) {
      const project = sampleData.projects.find(p => p.id === entry.projectId);
      return project?.name || 'Unknown Project';
    }
    return 'General Work';
  };

  const getClientName = (entry: TimeEntry) => {
    if (entry.taskId) {
      const task = sampleData.tasks.find(t => t.id === entry.taskId);
      if (task) {
        const company = sampleData.companies.find(c => c.id === task.companyId);
        if (company) {
          const client = sampleData.clients.find(c => c.id === company.clientId);
          return client?.name || 'Unknown Client';
        }
      }
    }
    if (entry.projectId) {
      const project = sampleData.projects.find(p => p.id === entry.projectId);
      if (project) {
        const client = sampleData.clients.find(c => c.id === project.clientId);
        return client?.name || 'Unknown Client';
      }
    }
    return 'Internal';
  };

  const getUserName = (userId: string) => {
    const user = sampleData.users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
  };

  const getStatusColor = (status: TimeEntry['status']) => {
    switch (status) {
      case 'draft': return 'gray';
      case 'submitted': return 'blue';
      case 'approved': return 'green';
      case 'rejected': return 'red';
      default: return 'gray';
    }
  };

  const handleEdit = (entry: TimeEntry) => {
    setEditingEntry({ ...entry });
    setEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingEntry) {
      // In a real app, this would update the backend
      console.log('Saving time entry:', editingEntry);
      setEditModalOpen(false);
      setEditingEntry(null);
    }
  };

  const handleApprove = (entryId: string) => {
    console.log('Approving entry:', entryId);
    // Update entry status to approved
  };

  const handleReject = (entryId: string) => {
    console.log('Rejecting entry:', entryId);
    // Update entry status to rejected
  };

  const handleDelete = (entryId: string) => {
    console.log('Deleting entry:', entryId);
    // Delete entry
  };

  const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.hours, 0);
  const billableHours = filteredEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.hours, 0);

  return (
    <>
      <Card>
        <Stack gap="md">
          <Group justify="space-between">
            <Group gap="xs">
              <IconClock size={20} />
              <Text fw={600}>Timesheet</Text>
            </Group>
            <Group gap="sm">
              <Select
                placeholder="Select week"
                value={selectedWeek}
                onChange={(value) => setSelectedWeek(value || 'current')}
                data={[
                  { value: 'current', label: 'Current Week' },
                  { value: 'last', label: 'Last Week' },
                  { value: 'two-weeks', label: '2 Weeks Ago' },
                ]}
                w={150}
              />
              <Select
                placeholder="Status"
                value={statusFilter}
                onChange={(value) => setStatusFilter(value || 'all')}
                data={[
                  { value: 'all', label: 'All Status' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'submitted', label: 'Submitted' },
                  { value: 'approved', label: 'Approved' },
                  { value: 'rejected', label: 'Rejected' },
                ]}
                w={120}
              />
            </Group>
          </Group>

          <Group gap="xl">
            <div>
              <Text size="sm" c="dimmed">Total Hours</Text>
              <Text size="lg" fw={600}>{totalHours.toFixed(2)}</Text>
            </div>
            <div>
              <Text size="sm" c="dimmed">Billable Hours</Text>
              <Text size="lg" fw={600} c="green">{billableHours.toFixed(2)}</Text>
            </div>
            <div>
              <Text size="sm" c="dimmed">Non-Billable Hours</Text>
              <Text size="lg" fw={600} c="orange">{(totalHours - billableHours).toFixed(2)}</Text>
            </div>
          </Group>

          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Date</Table.Th>
                {!userId && <Table.Th>User</Table.Th>}
                <Table.Th>Client</Table.Th>
                <Table.Th>Task/Project</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Hours</Table.Th>
                <Table.Th>Billable</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {paginatedEntries.map((entry) => (
                <Table.Tr key={entry.id}>
                  <Table.Td>
                    <Text size="sm">
                      {entry.date.toLocaleDateString()}
                    </Text>
                  </Table.Td>
                  {!userId && (
                    <Table.Td>
                      <Text size="sm">{getUserName(entry.userId)}</Text>
                    </Table.Td>
                  )}
                  <Table.Td>
                    <Text size="sm">{getClientName(entry)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{getTaskOrProjectName(entry)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" lineClamp={2}>
                      {entry.description}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {entry.hours.toFixed(2)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      size="sm"
                      color={entry.billable ? 'green' : 'gray'}
                      variant="light"
                    >
                      {entry.billable ? 'Yes' : 'No'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      size="sm"
                      color={getStatusColor(entry.status)}
                      variant="light"
                    >
                      {entry.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      {entry.status === 'draft' && (
                        <ActionIcon
                          size="sm"
                          variant="subtle"
                          onClick={() => handleEdit(entry)}
                        >
                          <IconEdit size={14} />
                        </ActionIcon>
                      )}
                      
                      {showApprovalActions && entry.status === 'submitted' && (
                        <>
                          <ActionIcon
                            size="sm"
                            variant="subtle"
                            color="green"
                            onClick={() => handleApprove(entry.id)}
                          >
                            <IconCheck size={14} />
                          </ActionIcon>
                          <ActionIcon
                            size="sm"
                            variant="subtle"
                            color="red"
                            onClick={() => handleReject(entry.id)}
                          >
                            <IconX size={14} />
                          </ActionIcon>
                        </>
                      )}
                      
                      {entry.status === 'draft' && (
                        <ActionIcon
                          size="sm"
                          variant="subtle"
                          color="red"
                          onClick={() => handleDelete(entry.id)}
                        >
                          <IconTrash size={14} />
                        </ActionIcon>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>

          {totalPages > 1 && (
            <Group justify="center">
              <Pagination
                value={currentPage}
                onChange={setCurrentPage}
                total={totalPages}
                size="sm"
              />
            </Group>
          )}
        </Stack>
      </Card>

      <Modal
        opened={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Time Entry"
        size="md"
      >
        {editingEntry && (
          <Stack gap="md">
            <TextInput
              label="Description"
              value={editingEntry.description}
              onChange={(e) => setEditingEntry({
                ...editingEntry,
                description: e.target.value
              })}
            />
            
            <NumberInput
              label="Hours"
              value={editingEntry.hours}
              onChange={(value) => setEditingEntry({
                ...editingEntry,
                hours: Number(value) || 0
              })}
              min={0}
              step={0.25}
              decimalScale={2}
            />
            
            <Switch
              label="Billable"
              checked={editingEntry.billable}
              onChange={(e) => setEditingEntry({
                ...editingEntry,
                billable: e.target.checked
              })}
            />

            {editingEntry.status === 'rejected' && editingEntry.rejectionReason && (
              <Alert icon={<IconAlertCircle size={16} />} color="red" variant="light">
                <Text size="sm">
                  <strong>Rejection Reason:</strong> {editingEntry.rejectionReason}
                </Text>
              </Alert>
            )}
            
            <Group justify="flex-end" gap="sm">
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
}
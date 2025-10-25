'use client';

import { useState } from 'react';
import {
  Card,
  Title,
  Text,
  TextInput,
  Select,
  Button,
  Group,
  Stack,
  Table,
  Badge,
  ActionIcon,
  Modal,
  Switch,
  Avatar,
  Menu,
  Pagination,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconDots,
  IconUserCheck,
  IconUserX,
  IconMail,
  IconCheck,
  IconAlertTriangle,
} from '@tabler/icons-react';
import { User, UserRole } from '@/lib/auth/types';

interface NewUser {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  sendInvite: boolean;
}

const roleLabels: Record<UserRole, string> = {
  firm_admin: 'Firm Admin',
  manager: 'Manager',
  bookkeeper: 'Bookkeeper',
  client_portal: 'Client Portal'
};

const roleColors: Record<UserRole, string> = {
  firm_admin: 'red',
  manager: 'blue',
  bookkeeper: 'green',
  client_portal: 'gray'
};

// Mock user data
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@acmebookkeeping.com',
    firstName: 'John',
    lastName: 'Smith',
    role: 'firm_admin',
    firmId: 'firm-1',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-12-01'),
    preferences: {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: { email: true, push: true, sms: false },
      dashboard: { showUpcomingTasks: true, showRecentCommunications: true, maxTasksDisplay: 5 }
    }
  },
  {
    id: '2',
    email: 'sarah.manager@acmebookkeeping.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'manager',
    firmId: 'firm-1',
    isActive: true,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-11-28'),
    preferences: {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: { email: true, push: true, sms: true },
      dashboard: { showUpcomingTasks: true, showRecentCommunications: true, maxTasksDisplay: 5 }
    }
  },
  {
    id: '3',
    email: 'mike.bookkeeper@acmebookkeeping.com',
    firstName: 'Mike',
    lastName: 'Davis',
    role: 'bookkeeper',
    firmId: 'firm-1',
    isActive: true,
    createdAt: new Date('2024-03-10'),
    updatedAt: new Date('2024-12-05'),
    preferences: {
      theme: 'dark',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '24h',
      notifications: { email: true, push: false, sms: false },
      dashboard: { showUpcomingTasks: true, showRecentCommunications: false, maxTasksDisplay: 3 }
    }
  },
  {
    id: '4',
    email: 'lisa.bookkeeper@acmebookkeeping.com',
    firstName: 'Lisa',
    lastName: 'Wilson',
    role: 'bookkeeper',
    firmId: 'firm-1',
    isActive: false,
    createdAt: new Date('2024-04-20'),
    updatedAt: new Date('2024-10-15'),
    preferences: {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: { email: true, push: true, sms: false },
      dashboard: { showUpcomingTasks: true, showRecentCommunications: true, maxTasksDisplay: 5 }
    }
  }
];

export function UserManagement() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState(1);
  const [opened, { open, close }] = useDisclosure(false);
  const [editOpened, { open: openEdit, close: closeEdit }] = useDisclosure(false);

  const form = useForm<NewUser>({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: 'bookkeeper',
      sendInvite: true
    },
    validate: {
      firstName: (value) => value.length < 2 ? 'First name must be at least 2 characters' : null,
      lastName: (value) => value.length < 2 ? 'Last name must be at least 2 characters' : null,
      email: (value) => !/^\S+@\S+$/.test(value) ? 'Invalid email address' : null
    }
  });

  const editForm = useForm<Partial<User>>({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: 'bookkeeper',
      isActive: true
    }
  });

  const handleAddUser = async (values: NewUser) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUser: User = {
        id: Date.now().toString(),
        ...values,
        firmId: 'firm-1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        preferences: {
          theme: 'light',
          timezone: 'America/New_York',
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          notifications: { email: true, push: true, sms: false },
          dashboard: { showUpcomingTasks: true, showRecentCommunications: true, maxTasksDisplay: 5 }
        }
      };

      setUsers(prev => [...prev, newUser]);
      form.reset();
      close();
      
      notifications.show({
        title: 'User Added',
        message: `${values.firstName} ${values.lastName} has been added${values.sendInvite ? ' and invited' : ''}`,
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to add user',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = async (values: Partial<User>) => {
    if (!selectedUser) return;
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsers(prev => prev.map(user => 
        user.id === selectedUser.id 
          ? { ...user, ...values, updatedAt: new Date() }
          : user
      ));
      
      closeEdit();
      setSelectedUser(null);
      
      notifications.show({
        title: 'User Updated',
        message: 'User information has been updated',
        color: 'green',
        icon: <IconCheck size={16} />
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update user',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (user: User) => {
    try {
      setUsers(prev => prev.map(u => 
        u.id === user.id 
          ? { ...u, isActive: !u.isActive, updatedAt: new Date() }
          : u
      ));
      
      notifications.show({
        title: user.isActive ? 'User Deactivated' : 'User Activated',
        message: `${user.firstName} ${user.lastName} has been ${user.isActive ? 'deactivated' : 'activated'}`,
        color: user.isActive ? 'orange' : 'green'
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update user status',
        color: 'red'
      });
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (!confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    try {
      setUsers(prev => prev.filter(u => u.id !== user.id));
      
      notifications.show({
        title: 'User Deleted',
        message: `${user.firstName} ${user.lastName} has been deleted`,
        color: 'red'
      });
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to delete user',
        color: 'red'
      });
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    editForm.setValues({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
    openEdit();
  };

  const itemsPerPage = 10;
  const totalPages = Math.ceil(users.length / itemsPerPage);
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedUsers = users.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Stack gap="lg">
      <Card withBorder>
        <Group justify="space-between" mb="md">
          <div>
            <Title order={3}>User Management</Title>
            <Text size="sm" c="dimmed">
              Manage firm users and their roles
            </Text>
          </div>
          <Button leftSection={<IconPlus size={16} />} onClick={open}>
            Add User
          </Button>
        </Group>

        <Alert icon={<IconAlertTriangle size={16} />} color="yellow" mb="md">
          You have {users.filter(u => u.isActive).length} active users out of {users.filter(u => u.role !== 'client_portal').length} total staff members.
        </Alert>

        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>User</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Last Active</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {paginatedUsers.map((user) => (
              <Table.Tr key={user.id}>
                <Table.Td>
                  <Group gap="sm">
                    <Avatar size="sm" color="blue">
                      {user.firstName[0]}{user.lastName[0]}
                    </Avatar>
                    <div>
                      <Text size="sm" fw={500}>
                        {user.firstName} {user.lastName}
                      </Text>
                    </div>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{user.email}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={roleColors[user.role]} variant="light">
                    {roleLabels[user.role]}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Badge color={user.isActive ? 'green' : 'gray'} variant="light">
                    {user.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {user.updatedAt.toLocaleDateString()}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Menu shadow="md" width={200}>
                    <Menu.Target>
                      <ActionIcon variant="subtle" color="gray">
                        <IconDots size={16} />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<IconEdit size={14} />}
                        onClick={() => openEditModal(user)}
                      >
                        Edit User
                      </Menu.Item>
                      <Menu.Item
                        leftSection={user.isActive ? <IconUserX size={14} /> : <IconUserCheck size={14} />}
                        onClick={() => handleToggleActive(user)}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<IconMail size={14} />}
                      >
                        Send Invite
                      </Menu.Item>
                      <Menu.Divider />
                      <Menu.Item
                        leftSection={<IconTrash size={14} />}
                        color="red"
                        onClick={() => handleDeleteUser(user)}
                      >
                        Delete User
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination
              value={activePage}
              onChange={setActivePage}
              total={totalPages}
            />
          </Group>
        )}
      </Card>

      {/* Add User Modal */}
      <Modal opened={opened} onClose={close} title="Add New User" size="md">
        <form onSubmit={form.onSubmit(handleAddUser)}>
          <Stack gap="md">
            <Group grow>
              <TextInput
                label="First Name"
                placeholder="Enter first name"
                required
                {...form.getInputProps('firstName')}
              />
              <TextInput
                label="Last Name"
                placeholder="Enter last name"
                required
                {...form.getInputProps('lastName')}
              />
            </Group>
            
            <TextInput
              label="Email Address"
              placeholder="Enter email address"
              type="email"
              required
              {...form.getInputProps('email')}
            />
            
            <Select
              label="Role"
              placeholder="Select role"
              data={[
                { value: 'firm_admin', label: 'Firm Admin' },
                { value: 'manager', label: 'Manager' },
                { value: 'bookkeeper', label: 'Bookkeeper' }
              ]}
              required
              {...form.getInputProps('role')}
            />
            
            <Switch
              label="Send invitation email"
              description="User will receive an email to set up their account"
              {...form.getInputProps('sendInvite', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Add User
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal opened={editOpened} onClose={closeEdit} title="Edit User" size="md">
        <form onSubmit={editForm.onSubmit(handleEditUser)}>
          <Stack gap="md">
            <Group grow>
              <TextInput
                label="First Name"
                placeholder="Enter first name"
                required
                {...editForm.getInputProps('firstName')}
              />
              <TextInput
                label="Last Name"
                placeholder="Enter last name"
                required
                {...editForm.getInputProps('lastName')}
              />
            </Group>
            
            <TextInput
              label="Email Address"
              placeholder="Enter email address"
              type="email"
              required
              {...editForm.getInputProps('email')}
            />
            
            <Select
              label="Role"
              placeholder="Select role"
              data={[
                { value: 'firm_admin', label: 'Firm Admin' },
                { value: 'manager', label: 'Manager' },
                { value: 'bookkeeper', label: 'Bookkeeper' }
              ]}
              required
              {...editForm.getInputProps('role')}
            />
            
            <Switch
              label="Active User"
              description="User can access the system"
              {...editForm.getInputProps('isActive', { type: 'checkbox' })}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={closeEdit}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Update User
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
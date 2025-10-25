import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { PriorityTasks } from '../PriorityTasks';
import { MockAPI } from '@/lib/mock-api';

// Mock the MockAPI
jest.mock('@/lib/mock-api', () => ({
  MockAPI: {
    getTasks: jest.fn(),
    updateTaskStatus: jest.fn(),
  },
}));

// Mock notifications
jest.mock('@mantine/notifications', () => ({
  notifications: {
    show: jest.fn(),
  },
  Notifications: () => <div data-testid="notifications" />,
}));

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>
    <Notifications />
    {children}
  </MantineProvider>
);

const mockTasks = [
  {
    id: '1',
    title: 'Monthly Bookkeeping',
    description: 'Complete monthly bookkeeping for client',
    type: 'bookkeeping' as const,
    priority: 'high' as const,
    status: 'not_started' as const,
    companyId: 'company1',
    assignedUserId: 'user1',
    estimatedHours: 4,
    actualHours: 0,
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    startDate: new Date(),
    isRecurring: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'Tax Preparation',
    description: 'Prepare quarterly tax returns',
    type: 'tax_prep' as const,
    priority: 'urgent' as const,
    status: 'in_progress' as const,
    companyId: 'company2',
    assignedUserId: 'user1',
    estimatedHours: 6,
    actualHours: 2,
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
    startDate: new Date(),
    isRecurring: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe('PriorityTasks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (MockAPI.getTasks as jest.Mock).mockResolvedValue(mockTasks);
    (MockAPI.updateTaskStatus as jest.Mock).mockResolvedValue(mockTasks[0]);
  });

  it('shows locked state when opening routine not completed', () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={false} />
      </TestWrapper>
    );

    expect(screen.getByText('Priority Tasks')).toBeInTheDocument();
    expect(screen.getByText('Locked')).toBeInTheDocument();
    expect(screen.getByText('Complete your opening day routine to access your priority tasks.')).toBeInTheDocument();
  });

  it('loads and displays priority tasks when opening routine completed', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Monthly Bookkeeping')).toBeInTheDocument();
      expect(screen.getByText('Tax Preparation')).toBeInTheDocument();
    });

    expect(MockAPI.getTasks).toHaveBeenCalled();
  });

  it('sorts tasks by priority correctly', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      const taskElements = screen.getAllByText(/#\d+/);
      expect(taskElements[0]).toHaveTextContent('#1'); // Urgent task should be first
    });
  });

  it('shows progress bar for tasks with actual hours', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('2h / 6h')).toBeInTheDocument();
    });
  });

  it('allows changing task status', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      const statusSelects = screen.getAllByDisplayValue('not_started');
      fireEvent.change(statusSelects[0], { target: { value: 'in_progress' } });
    });

    expect(MockAPI.updateTaskStatus).toHaveBeenCalledWith('1', 'in_progress');
  });

  it('shows timer controls for each task', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      const timerButtons = screen.getAllByLabelText('Start Timer');
      expect(timerButtons).toHaveLength(2);
    });
  });

  it('allows completing tasks', async () => {
    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      const completeButtons = screen.getAllByText('Complete');
      fireEvent.click(completeButtons[0]);
    });

    expect(MockAPI.updateTaskStatus).toHaveBeenCalledWith('1', 'completed');
  });

  it('shows overdue badge for overdue tasks', async () => {
    const overdueTasks = [
      {
        ...mockTasks[0],
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
    ];

    (MockAPI.getTasks as jest.Mock).mockResolvedValue(overdueTasks);

    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('2 days overdue')).toBeInTheDocument();
    });
  });

  it('shows due soon badge for tasks due within 2 days', async () => {
    const dueSoonTasks = [
      {
        ...mockTasks[0],
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      },
    ];

    (MockAPI.getTasks as jest.Mock).mockResolvedValue(dueSoonTasks);

    render(
      <TestWrapper>
        <PriorityTasks openingCompleted={true} />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Due in 1 days')).toBeInTheDocument();
    });
  });
});
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { DailyRoutines } from '../DailyRoutines';

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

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

describe('DailyRoutines', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  it('renders daily routines component', () => {
    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    expect(screen.getByText('Daily Routines')).toBeInTheDocument();
    expect(screen.getByText('Opening Day Routine')).toBeInTheDocument();
    expect(screen.getByText('Closing Day Routine')).toBeInTheDocument();
  });

  it('shows opening routine as not completed initially', () => {
    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    expect(screen.getByText('Start Opening')).toBeInTheDocument();
    expect(screen.getByText('Start your day with focus and clarity')).toBeInTheDocument();
  });

  it('opens opening routine modal when button is clicked', () => {
    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Start Opening'));
    expect(screen.getByText('Opening Day Routine')).toBeInTheDocument();
    expect(screen.getByLabelText('Brain Dump')).toBeInTheDocument();
  });

  it('shows completed status when opening routine is completed today', () => {
    const today = new Date();
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      openingCompleted: true,
      openingCompletedAt: today.toISOString(),
    }));

    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    expect(screen.getByText('Opening Complete')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('resets status for new day', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      openingCompleted: true,
      openingCompletedAt: yesterday.toISOString(),
    }));

    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('dailyRoutineStatus');
    expect(screen.getByText('Start Opening')).toBeInTheDocument();
  });

  it('disables closing routine before afternoon', () => {
    // Mock current time to be morning (10 AM)
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);

    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    const closingButton = screen.getByText('Available Later');
    expect(closingButton).toBeDisabled();
  });

  it('enables closing routine in the evening', () => {
    // Mock current time to be evening (6 PM)
    jest.spyOn(Date.prototype, 'getHours').mockReturnValue(18);

    render(
      <TestWrapper>
        <DailyRoutines />
      </TestWrapper>
    );

    expect(screen.getByText('Start Closing')).toBeInTheDocument();
  });
});
'use client';

import { useState } from 'react';
import { 
  ActionIcon, 
  Group, 
  Text, 
  Badge,
  Modal,
  Stack,
  Button
} from '@mantine/core';
import { 
  IconHome, 
  IconChecklist, 
  IconClock,
  IconCamera,
  IconBell,
  IconPlus
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  action: () => void;
  color?: string;
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const [quickActionsOpened, { open: openQuickActions, close: closeQuickActions }] = useDisclosure();
  const [unreadNotifications] = useState(3); // Mock unread count

  const navItems = [
    {
      icon: IconHome,
      label: 'Home',
      href: '/',
      active: pathname === '/'
    },
    {
      icon: IconChecklist,
      label: 'Tasks',
      href: '/tasks',
      active: pathname === '/tasks'
    },
    {
      icon: IconClock,
      label: 'Time',
      href: '/time',
      active: pathname === '/time'
    },
    {
      icon: IconBell,
      label: 'Alerts',
      href: '/notifications',
      active: pathname === '/notifications',
      badge: unreadNotifications
    }
  ];

  const quickActions: QuickAction[] = [
    {
      id: 'add-task',
      label: 'Add Task',
      icon: IconChecklist,
      action: () => {
        // Navigate to task creation
        window.location.href = '/tasks?action=create';
        closeQuickActions();
      },
      color: 'blue'
    },
    {
      id: 'start-timer',
      label: 'Start Timer',
      icon: IconClock,
      action: () => {
        // Navigate to time tracker
        window.location.href = '/time?action=start';
        closeQuickActions();
      },
      color: 'green'
    },
    {
      id: 'capture-document',
      label: 'Capture Document',
      icon: IconCamera,
      action: () => {
        // Navigate to document capture
        window.location.href = '/documents?action=capture';
        closeQuickActions();
      },
      color: 'orange'
    }
  ];

  return (
    <>
      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden">
        <div className="flex items-center justify-around py-2 px-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="flex-1">
              <div className="flex flex-col items-center py-1 px-2 relative">
                <div className="relative">
                  <ActionIcon
                    variant={item.active ? 'filled' : 'subtle'}
                    color={item.active ? 'blue' : 'gray'}
                    size="lg"
                  >
                    <item.icon size={20} />
                  </ActionIcon>
                  
                  {item.badge && item.badge > 0 && (
                    <Badge
                      size="xs"
                      color="red"
                      variant="filled"
                      className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </Badge>
                  )}
                </div>
                
                <Text
                  size="xs"
                  c={item.active ? 'blue' : 'dimmed'}
                  fw={item.active ? 600 : 400}
                  className="mt-1"
                >
                  {item.label}
                </Text>
              </div>
            </Link>
          ))}
          
          {/* Quick Actions Button */}
          <div className="flex-1">
            <div className="flex flex-col items-center py-1 px-2">
              <ActionIcon
                variant="gradient"
                gradient={{ from: 'blue', to: 'cyan' }}
                size="lg"
                onClick={openQuickActions}
              >
                <IconPlus size={20} />
              </ActionIcon>
              
              <Text size="xs" c="blue" fw={600} className="mt-1">
                Quick
              </Text>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Modal */}
      <Modal
        opened={quickActionsOpened}
        onClose={closeQuickActions}
        title="Quick Actions"
        size="sm"
        centered
      >
        <Stack gap="sm">
          {quickActions.map((action) => (
            <Button
              key={action.id}
              variant="light"
              color={action.color}
              size="md"
              leftSection={<action.icon size={20} />}
              onClick={action.action}
              className="justify-start h-12"
            >
              {action.label}
            </Button>
          ))}
        </Stack>
      </Modal>
    </>
  );
}
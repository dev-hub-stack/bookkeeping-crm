'use client';

import { useState } from 'react';
import { 
  IconDashboard, 
  IconUsers, 
  IconChecklist, 
  IconCalendar,
  IconClock,
  IconMessageCircle,
  IconFileText,
  IconChartBar,
  IconSettings,
  IconLogout,
  IconChevronLeft,
  IconChevronRight,
  IconUserCircle,
  IconBriefcase
} from '@tabler/icons-react';
import { NavLink, Stack, Group, Text, ActionIcon, Box } from '@mantine/core';
import Link from 'next/link';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  onMobileClose?: () => void;
  isMobile?: boolean;
}

const navigationItems = [
  { icon: IconDashboard, label: 'Dashboard', href: '/' },
  { icon: IconUsers, label: 'Clients', href: '/clients' },
  { icon: IconChecklist, label: 'Tasks', href: '/tasks' },
  { icon: IconBriefcase, label: 'Projects', href: '/projects' },
  { icon: IconCalendar, label: 'Calendar', href: '/calendar' },
  { icon: IconClock, label: 'Time Tracking', href: '/time' },
  { icon: IconMessageCircle, label: 'Communications', href: '/communications' },
  { icon: IconFileText, label: 'Documents', href: '/documents' },
  { icon: IconUserCircle, label: 'Client Portal', href: '/client-portal' },
  { icon: IconChartBar, label: 'Reports', href: '/reports' },
];

const bottomItems = [
  { icon: IconSettings, label: 'Settings', href: '/settings' },
  { icon: IconLogout, label: 'Logout', href: '/logout' },
];

export function Sidebar({ collapsed = false, onToggle, onMobileClose, isMobile }: SidebarProps) {
  const [active, setActive] = useState('Dashboard');

  const handleNavClick = (label: string) => {
    setActive(label);
    if (isMobile && onMobileClose) {
      onMobileClose();
    }
  };

  return (
    <Box
      className={`
        h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out
        ${collapsed && !isMobile ? 'w-16' : 'w-64'}
        ${isMobile ? 'w-64' : ''}
      `}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <Group justify="space-between" align="center">
            {(!collapsed || isMobile) && (
              <div>
                <Text size="lg" fw={600} c="primary">
                  BookkeepingCRM
                </Text>
                <Text size="xs" c="dimmed">
                  Professional Edition
                </Text>
              </div>
            )}
            {!isMobile && (
              <ActionIcon
                variant="subtle"
                size="sm"
                onClick={onToggle}
                className="ml-auto"
              >
                {collapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
              </ActionIcon>
            )}
          </Group>
        </div>

        {/* Main Navigation */}
        <div className="flex-1 p-2">
          <Stack gap="xs">
            {navigationItems.map((item) => (
              <NavLink
                key={item.label}
                component={Link}
                href={item.href}
                label={(collapsed && !isMobile) ? undefined : item.label}
                leftSection={<item.icon size={20} />}
                active={active === item.label}
                onClick={() => handleNavClick(item.label)}
                className={`
                  rounded-md transition-colors
                  ${(collapsed && !isMobile) ? 'justify-center' : ''}
                `}
                styles={{
                  root: {
                    padding: (collapsed && !isMobile) ? '8px' : '12px',
                  },
                  label: {
                    fontSize: '14px',
                    fontWeight: 500,
                  },
                }}
              />
            ))}
          </Stack>
        </div>

        {/* Bottom Navigation */}
        <div className="p-2 border-t border-gray-200">
          <Stack gap="xs">
            {bottomItems.map((item) => (
              <NavLink
                key={item.label}
                component={Link}
                href={item.href}
                label={(collapsed && !isMobile) ? undefined : item.label}
                leftSection={<item.icon size={20} />}
                onClick={() => handleNavClick(item.label)}
                className={`
                  rounded-md transition-colors
                  ${(collapsed && !isMobile) ? 'justify-center' : ''}
                `}
                styles={{
                  root: {
                    padding: (collapsed && !isMobile) ? '8px' : '12px',
                  },
                  label: {
                    fontSize: '14px',
                    fontWeight: 500,
                  },
                }}
              />
            ))}
          </Stack>
        </div>
      </div>
    </Box>
  );
}
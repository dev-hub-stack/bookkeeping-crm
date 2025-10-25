'use client';

import { ReactNode } from 'react';
import {
  AppShell,
  Group,
  Text,
  UnstyledButton,
  Avatar,
  Menu,
  Badge,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconBell,
  IconSettings,
  IconLogout,
  IconUser,
  IconChevronDown,
  IconHelp,
} from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';

interface ClientPortalLayoutProps {
  children: ReactNode;
}

export function ClientPortalLayout({ children }: ClientPortalLayoutProps) {
  const { user, logout } = useAuth();

  return (
    <AppShell
      header={{ height: 60 }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          {/* Logo/Brand */}
          <Group>
            <Text size="xl" fw={700} c="blue">
              BookkeepingCRM
            </Text>
            <Badge color="blue" size="sm">
              Client Portal
            </Badge>
          </Group>

          {/* User Menu */}
          <Group>
            <Tooltip label="Notifications">
              <ActionIcon variant="light" size="lg">
                <IconBell size={18} />
              </ActionIcon>
            </Tooltip>

            <Tooltip label="Help & Support">
              <ActionIcon variant="light" size="lg">
                <IconHelp size={18} />
              </ActionIcon>
            </Tooltip>

            <Menu shadow="md" width={200}>
              <Menu.Target>
                <UnstyledButton>
                  <Group gap="xs">
                    <Avatar size="sm" color="blue">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </Avatar>
                    <div style={{ flex: 1 }}>
                      <Text size="sm" fw={500}>
                        {user?.firstName} {user?.lastName}
                      </Text>
                      <Text size="xs" c="dimmed">
                        Client Portal
                      </Text>
                    </div>
                    <IconChevronDown size={14} />
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>Account</Menu.Label>
                <Menu.Item leftSection={<IconUser size={14} />}>
                  Profile Settings
                </Menu.Item>
                <Menu.Item leftSection={<IconSettings size={14} />}>
                  Preferences
                </Menu.Item>
                <Menu.Item leftSection={<IconHelp size={14} />}>
                  Help & Support
                </Menu.Item>

                <Menu.Divider />

                <Menu.Item
                  leftSection={<IconLogout size={14} />}
                  color="red"
                  onClick={logout}
                >
                  Sign Out
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Main>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
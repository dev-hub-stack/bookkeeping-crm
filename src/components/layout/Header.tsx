'use client';

import { useState } from 'react';
import { Group, Text, ActionIcon, Avatar, Menu, TextInput, rem, Modal, Badge, Burger } from '@mantine/core';
import { 
  IconSearch, 
  IconBell, 
  IconUser, 
  IconSettings, 
  IconLogout,
  IconChevronDown 
} from '@tabler/icons-react';
import { useAuth } from '@/lib/auth/context';
import { UserProfile } from '@/components/auth/UserProfile';

interface HeaderProps {
  title?: string;
  onMobileMenuToggle?: () => void;
  isMobile?: boolean;
}

export function Header({ title = 'Dashboard', onMobileMenuToggle, isMobile }: HeaderProps) {
  const { user, logout } = useAuth();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'firm_admin': return 'red';
      case 'manager': return 'blue';
      case 'bookkeeper': return 'green';
      case 'client_portal': return 'gray';
      default: return 'gray';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'firm_admin': return 'Firm Admin';
      case 'manager': return 'Manager';
      case 'bookkeeper': return 'Bookkeeper';
      case 'client_portal': return 'Client Portal';
      default: return role;
    }
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    return `${user.firstName[0]}${user.lastName[0]}`;
  };

  return (
    <>
      <div className="h-14 sm:h-16 bg-white border-b border-gray-200 px-4 sm:px-6">
        <Group justify="space-between" align="center" h="100%">
          {/* Left Section */}
          <Group gap="md">
            {/* Mobile Menu Button */}
            {isMobile && (
              <Burger
                opened={false}
                onClick={onMobileMenuToggle}
                size="sm"
                aria-label="Toggle navigation"
              />
            )}
            
            {/* Page Title */}
            <div>
              <Text size={isMobile ? "lg" : "xl"} fw={600} c="dark" className="truncate max-w-[200px] sm:max-w-none">
                {title}
              </Text>
            </div>
          </Group>

          {/* Right Section */}
          <Group gap={isMobile ? "xs" : "md"}>
            {/* Search - Hidden on mobile, shown on larger screens */}
            {!isMobile && (
              <TextInput
                placeholder="Search..."
                leftSection={<IconSearch size={16} />}
                className="w-48 lg:w-64"
                styles={{
                  input: {
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  },
                }}
              />
            )}

            {/* Mobile Search Button */}
            {isMobile && (
              <ActionIcon variant="subtle" size="lg">
                <IconSearch size={18} />
              </ActionIcon>
            )}

            {/* Notifications */}
            <ActionIcon variant="subtle" size="lg">
              <IconBell size={isMobile ? 18 : 20} />
            </ActionIcon>

            {/* User Menu */}
            {user && (
              <Menu shadow="md" width={220}>
                <Menu.Target>
                  <Group className="cursor-pointer hover:bg-gray-50 rounded-md p-1 sm:p-2 transition-colors">
                    <Avatar size={isMobile ? "xs" : "sm"} color="blue">
                      {getUserInitials()}
                    </Avatar>
                    {!isMobile && (
                      <div className="hidden sm:block">
                        <Text size="sm" fw={500}>
                          {user.firstName} {user.lastName}
                        </Text>
                        <Badge size="xs" color={getRoleBadgeColor(user.role)} variant="light">
                          {getRoleLabel(user.role)}
                        </Badge>
                      </div>
                    )}
                    <IconChevronDown size={isMobile ? 12 : 14} />
                  </Group>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Label>Account</Menu.Label>
                  <Menu.Item 
                    leftSection={<IconUser style={{ width: rem(14), height: rem(14) }} />}
                    onClick={() => setProfileModalOpen(true)}
                  >
                    Profile & Preferences
                  </Menu.Item>
                  <Menu.Item leftSection={<IconSettings style={{ width: rem(14), height: rem(14) }} />}>
                    Settings
                  </Menu.Item>
                  
                  <Menu.Divider />
                  
                  <Menu.Item 
                    color="red" 
                    leftSection={<IconLogout style={{ width: rem(14), height: rem(14) }} />}
                    onClick={handleLogout}
                  >
                    Logout
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}
          </Group>
        </Group>
      </div>

      {/* Profile Modal */}
      <Modal
        opened={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="User Profile & Preferences"
        size="lg"
        centered
      >
        <UserProfile onClose={() => setProfileModalOpen(false)} />
      </Modal>
    </>
  );
}
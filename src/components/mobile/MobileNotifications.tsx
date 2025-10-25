'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Text, 
  Button, 
  Group, 
  Stack, 
  ActionIcon,
  Badge,
  Switch,
  Modal,
  Divider
} from '@mantine/core';
import { 
  IconBell, 
  IconBellOff, 
  IconCheck,
  IconX,
  IconSettings,
  IconClock,
  IconAlertTriangle,
  IconMessageCircle,
  IconCalendar
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'deadline' | 'message' | 'system';
  priority: 'low' | 'medium' | 'high';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface NotificationSettings {
  pushEnabled: boolean;
  taskReminders: boolean;
  deadlineAlerts: boolean;
  messageNotifications: boolean;
  systemUpdates: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

export function MobileNotifications() {
  const [settingsModalOpened, { open: openSettingsModal, close: closeSettingsModal }] = useDisclosure();
  const [notificationList, setNotificationList] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    pushEnabled: true,
    taskReminders: true,
    deadlineAlerts: true,
    messageNotifications: true,
    systemUpdates: false,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    }
  });

  // Mock notifications
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: '1',
        title: 'Task Due Soon',
        message: 'Monthly reconciliation for ABC Corp is due in 2 hours',
        type: 'deadline',
        priority: 'high',
        timestamp: new Date(Date.now() - 300000), // 5 minutes ago
        read: false,
        actionUrl: '/tasks/123'
      },
      {
        id: '2',
        title: 'New Message',
        message: 'Client John Smith sent you a message',
        type: 'message',
        priority: 'medium',
        timestamp: new Date(Date.now() - 900000), // 15 minutes ago
        read: false,
        actionUrl: '/communications/456'
      },
      {
        id: '3',
        title: 'Task Completed',
        message: 'Payroll processing for XYZ LLC has been completed',
        type: 'task',
        priority: 'low',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        read: true
      }
    ];
    setNotificationList(mockNotifications);
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setSettings(prev => ({ ...prev, pushEnabled: true }));
        notifications.show({
          title: 'Notifications Enabled',
          message: 'You will now receive push notifications',
          color: 'green'
        });
      }
    }
  };

  const markAsRead = (id: string) => {
    setNotificationList(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotificationList(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotificationList(prev => prev.filter(notif => notif.id !== id));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task': return IconCheck;
      case 'deadline': return IconClock;
      case 'message': return IconMessageCircle;
      case 'system': return IconSettings;
      default: return IconBell;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const unreadCount = notificationList.filter(n => !n.read).length;

  return (
    <>
      <div className="space-y-4">
        {/* Notification Header */}
        <Card padding="md">
          <Group justify="space-between" align="center">
            <div>
              <Group gap="xs">
                <IconBell size={20} />
                <Text size="lg" fw={600}>Notifications</Text>
                {unreadCount > 0 && (
                  <Badge size="sm" color="red" variant="filled">
                    {unreadCount}
                  </Badge>
                )}
              </Group>
            </div>
            
            <Group gap="xs">
              {unreadCount > 0 && (
                <Button size="xs" variant="subtle" onClick={markAllAsRead}>
                  Mark all read
                </Button>
              )}
              <ActionIcon variant="subtle" onClick={openSettingsModal}>
                <IconSettings size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Card>   
     {/* Push Notification Permission */}
        {!settings.pushEnabled && 'Notification' in window && (
          <Card padding="md" className="bg-blue-50 border border-blue-200">
            <Group justify="space-between" align="center">
              <div>
                <Text size="sm" fw={500}>Enable Push Notifications</Text>
                <Text size="xs" c="dimmed">Stay updated with important alerts</Text>
              </div>
              <Button size="xs" onClick={requestNotificationPermission}>
                Enable
              </Button>
            </Group>
          </Card>
        )}

        {/* Notification List */}
        <div className="space-y-2">
          {notificationList.length === 0 ? (
            <Card padding="lg" className="text-center">
              <Stack gap="sm" align="center">
                <IconBellOff size={32} className="text-gray-400" />
                <Text size="sm" c="dimmed">No notifications</Text>
              </Stack>
            </Card>
          ) : (
            notificationList.map((notification) => {
              const IconComponent = getNotificationIcon(notification.type);
              
              return (
                <Card 
                  key={notification.id} 
                  padding="md" 
                  className={`border transition-colors ${
                    notification.read ? 'bg-gray-50' : 'bg-white border-blue-200'
                  }`}
                >
                  <Group align="flex-start" gap="sm">
                    <div className={`p-2 rounded-full ${
                      notification.read ? 'bg-gray-200' : 'bg-blue-100'
                    }`}>
                      <IconComponent 
                        size={16} 
                        className={notification.read ? 'text-gray-500' : 'text-blue-600'} 
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <Group justify="space-between" align="flex-start" mb="xs">
                        <Text 
                          size="sm" 
                          fw={notification.read ? 400 : 600}
                          className="truncate"
                        >
                          {notification.title}
                        </Text>
                        <Group gap="xs">
                          <Badge 
                            size="xs" 
                            color={getPriorityColor(notification.priority)}
                            variant="light"
                          >
                            {notification.priority}
                          </Badge>
                          <Text size="xs" c="dimmed">
                            {formatTimestamp(notification.timestamp)}
                          </Text>
                        </Group>
                      </Group>
                      
                      <Text 
                        size="xs" 
                        c="dimmed" 
                        className="line-clamp-2 mb-2"
                      >
                        {notification.message}
                      </Text>
                      
                      <Group gap="xs">
                        {!notification.read && (
                          <ActionIcon 
                            size="sm" 
                            variant="subtle" 
                            color="blue"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <IconCheck size={14} />
                          </ActionIcon>
                        )}
                        
                        <ActionIcon 
                          size="sm" 
                          variant="subtle" 
                          color="red"
                          onClick={() => deleteNotification(notification.id)}
                        >
                          <IconX size={14} />
                        </ActionIcon>
                        
                        {notification.actionUrl && (
                          <Button size="xs" variant="light">
                            View
                          </Button>
                        )}
                      </Group>
                    </div>
                  </Group>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Settings Modal */}
      <Modal
        opened={settingsModalOpened}
        onClose={closeSettingsModal}
        title="Notification Settings"
        size="sm"
        centered
      >
        <Stack gap="md">
          <div>
            <Text size="sm" fw={500} mb="xs">Push Notifications</Text>
            <Switch
              label="Enable push notifications"
              checked={settings.pushEnabled}
              onChange={(event) => 
                setSettings(prev => ({ ...prev, pushEnabled: event.currentTarget.checked }))
              }
            />
          </div>

          <Divider />

          <div>
            <Text size="sm" fw={500} mb="xs">Notification Types</Text>
            <Stack gap="xs">
              <Switch
                label="Task reminders"
                checked={settings.taskReminders}
                onChange={(event) => 
                  setSettings(prev => ({ ...prev, taskReminders: event.currentTarget.checked }))
                }
              />
              <Switch
                label="Deadline alerts"
                checked={settings.deadlineAlerts}
                onChange={(event) => 
                  setSettings(prev => ({ ...prev, deadlineAlerts: event.currentTarget.checked }))
                }
              />
              <Switch
                label="Message notifications"
                checked={settings.messageNotifications}
                onChange={(event) => 
                  setSettings(prev => ({ ...prev, messageNotifications: event.currentTarget.checked }))
                }
              />
              <Switch
                label="System updates"
                checked={settings.systemUpdates}
                onChange={(event) => 
                  setSettings(prev => ({ ...prev, systemUpdates: event.currentTarget.checked }))
                }
              />
            </Stack>
          </div>

          <Divider />

          <div>
            <Text size="sm" fw={500} mb="xs">Quiet Hours</Text>
            <Switch
              label="Enable quiet hours"
              checked={settings.quietHours.enabled}
              onChange={(event) => 
                setSettings(prev => ({ 
                  ...prev, 
                  quietHours: { ...prev.quietHours, enabled: event.currentTarget.checked }
                }))
              }
              mb="sm"
            />
            
            {settings.quietHours.enabled && (
              <Group gap="sm">
                <Text size="xs" c="dimmed">From</Text>
                <input
                  type="time"
                  value={settings.quietHours.start}
                  onChange={(e) => 
                    setSettings(prev => ({ 
                      ...prev, 
                      quietHours: { ...prev.quietHours, start: e.target.value }
                    }))
                  }
                  className="px-2 py-1 border rounded text-xs"
                />
                <Text size="xs" c="dimmed">to</Text>
                <input
                  type="time"
                  value={settings.quietHours.end}
                  onChange={(e) => 
                    setSettings(prev => ({ 
                      ...prev, 
                      quietHours: { ...prev.quietHours, end: e.target.value }
                    }))
                  }
                  className="px-2 py-1 border rounded text-xs"
                />
              </Group>
            )}
          </div>

          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" onClick={closeSettingsModal}>
              Cancel
            </Button>
            <Button onClick={closeSettingsModal}>
              Save Settings
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
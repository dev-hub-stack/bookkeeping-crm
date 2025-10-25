'use client';

import { useState, useEffect } from 'react';
import { Alert, Text, Group, ActionIcon } from '@mantine/core';
import { IconWifi, IconWifiOff, IconRefresh } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { offlineManager } from '@/lib/pwa/offline-manager';

export function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [showOfflineAlert, setShowOfflineAlert] = useState(false);

  useEffect(() => {
    // Initialize offline manager
    offlineManager.init();

    // Set initial online status
    setIsOnline(navigator.onLine);

    const handleOnline = async () => {
      setIsOnline(true);
      setShowOfflineAlert(false);
      
      // Show notification
      notifications.show({
        title: 'Back Online',
        message: 'Syncing offline changes...',
        color: 'green',
        icon: <IconWifi size={16} />,
        autoClose: 3000,
      });

      // Sync offline actions
      try {
        await offlineManager.syncOfflineActions();
        notifications.show({
          title: 'Sync Complete',
          message: 'All offline changes have been synced',
          color: 'green',
          autoClose: 2000,
        });
      } catch (error) {
        notifications.show({
          title: 'Sync Failed',
          message: 'Some changes could not be synced',
          color: 'orange',
          autoClose: 5000,
        });
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineAlert(true);
      
      notifications.show({
        title: 'You\'re Offline',
        message: 'Changes will be saved and synced when you\'re back online',
        color: 'orange',
        icon: <IconWifiOff size={16} />,
        autoClose: 5000,
      });
    };

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetry = () => {
    if (navigator.onLine) {
      window.location.reload();
    }
  };

  // Only show alert when offline
  if (!showOfflineAlert) {
    return null;
  }

  return (
    <Alert
      variant="light"
      color="orange"
      icon={<IconWifiOff size={16} />}
      className="fixed top-16 left-4 right-4 z-50 md:left-64 md:right-4"
      withCloseButton
      onClose={() => setShowOfflineAlert(false)}
    >
      <Group justify="space-between" align="center">
        <div>
          <Text size="sm" fw={500}>
            You&apos;re working offline
          </Text>
          <Text size="xs" c="dimmed">
            Changes will be saved and synced when connection is restored
          </Text>
        </div>
        
        <ActionIcon
          variant="subtle"
          color="orange"
          onClick={handleRetry}
          title="Check connection"
        >
          <IconRefresh size={16} />
        </ActionIcon>
      </Group>
    </Alert>
  );
}
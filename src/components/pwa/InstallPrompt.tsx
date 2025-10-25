'use client';

import { useState, useEffect } from 'react';
import { Card, Text, Button, Group, ActionIcon } from '@mantine/core';
import { IconDownload, IconX, IconDeviceMobile } from '@tabler/icons-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isInWebAppiOS = (window.navigator as { standalone?: boolean }).standalone === true;
    
    if (isStandalone || isInWebAppiOS) {
      setIsInstalled(true);
      return;
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show prompt after a delay (don't be too aggressive)
      setTimeout(() => {
        const hasSeenPrompt = localStorage.getItem('pwa-install-prompt-seen');
        const lastPromptTime = localStorage.getItem('pwa-install-prompt-time');
        
        // Show prompt if user hasn't seen it or it's been more than 7 days
        if (!hasSeenPrompt || (lastPromptTime && Date.now() - parseInt(lastPromptTime) > 7 * 24 * 60 * 60 * 1000)) {
          setShowPrompt(true);
        }
      }, 5000); // Show after 5 seconds
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for app installed event
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    await deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }

    // Clear the deferredPrompt
    setDeferredPrompt(null);
    setShowPrompt(false);
    
    // Remember that user has seen the prompt
    localStorage.setItem('pwa-install-prompt-seen', 'true');
    localStorage.setItem('pwa-install-prompt-time', Date.now().toString());
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-prompt-seen', 'true');
    localStorage.setItem('pwa-install-prompt-time', Date.now().toString());
  };

  // Don't show if already installed or no prompt available
  if (isInstalled || !showPrompt || !deferredPrompt) {
    return null;
  }

  return (
    <Card 
      padding="md" 
      className="fixed bottom-20 left-4 right-4 z-40 bg-gradient-to-r from-blue-500 to-purple-600 text-white md:hidden"
      style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}
    >
      <Group justify="space-between" align="flex-start">
        <div className="flex-1">
          <Group gap="sm" mb="xs">
            <IconDeviceMobile size={20} />
            <Text size="sm" fw={600}>
              Install BookkeepingCRM
            </Text>
          </Group>
          
          <Text size="xs" className="opacity-90 mb-3">
            Add to your home screen for quick access and offline functionality
          </Text>
          
          <Group gap="sm">
            <Button
              size="xs"
              variant="white"
              color="dark"
              leftSection={<IconDownload size={14} />}
              onClick={handleInstallClick}
            >
              Install
            </Button>
            
            <Button
              size="xs"
              variant="subtle"
              color="white"
              onClick={handleDismiss}
            >
              Not now
            </Button>
          </Group>
        </div>
        
        <ActionIcon
          variant="subtle"
          color="white"
          size="sm"
          onClick={handleDismiss}
        >
          <IconX size={16} />
        </ActionIcon>
      </Group>
    </Card>
  );
}
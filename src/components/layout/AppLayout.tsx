'use client';

import { useState } from 'react';
import { AppShell, useMatches } from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileBottomNav } from '../mobile/MobileBottomNav';
import { InstallPrompt, NetworkStatus } from '../pwa';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpened, { toggle: toggleMobileNav, close: closeMobileNav }] = useDisclosure();
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  // Responsive padding based on screen size
  const padding = useMatches({
    base: 'xs', // 10px on mobile
    sm: 'md',   // 16px on small screens
    md: 'lg',   // 20px on medium screens
    lg: 'xl',   // 24px on large screens
  });

  return (
    <AppShell
      navbar={{
        width: sidebarCollapsed ? 64 : 256,
        breakpoint: 'md',
        collapsed: { 
          mobile: !mobileNavOpened,
          desktop: false 
        },
      }}
      header={{ height: { base: 56, sm: 64 } }}
      padding={0}
    >
      <AppShell.Navbar p={0}>
        <Sidebar 
          collapsed={sidebarCollapsed && !isMobile} 
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onMobileClose={closeMobileNav}
          isMobile={isMobile}
        />
      </AppShell.Navbar>

      <AppShell.Header>
        <Header 
          title={title} 
          onMobileMenuToggle={toggleMobileNav}
          isMobile={isMobile}
        />
      </AppShell.Header>

      <AppShell.Main className="bg-gray-50 min-h-screen">
        <div className={`p-${padding} pb-20 md:pb-6`}>
          {children}
        </div>
        
        {/* PWA Components */}
        <NetworkStatus />
        <InstallPrompt />
        
        {/* Mobile Bottom Navigation */}
        {isMobile && <MobileBottomNav />}
      </AppShell.Main>
    </AppShell>
  );
}
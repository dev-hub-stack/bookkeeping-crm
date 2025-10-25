import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { mantineTheme } from '@/theme/mantine-theme';
import { AuthProvider } from '@/lib/auth/context';
import { ClientOnlyAuth } from '@/components/auth/ClientOnlyAuth';
import "./globals.css";
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/dropzone/styles.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BookkeepingCRM - Professional Edition',
  description: 'Comprehensive CRM and task management system for bookkeeping firms',
  manifest: '/manifest.json',
  themeColor: '#1c7ed6',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BookkeepingCRM',
  },
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="BookkeepingCRM" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <MantineProvider theme={mantineTheme} defaultColorScheme="light">
          <ClientOnlyAuth>
            <AuthProvider>
              <Notifications />
              {children}
            </AuthProvider>
          </ClientOnlyAuth>
        </MantineProvider>
      </body>
    </html>
  );
}

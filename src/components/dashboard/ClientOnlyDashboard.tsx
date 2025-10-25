'use client';

import { useEffect, useState } from 'react';
import { Center, Loader } from '@mantine/core';

interface ClientOnlyDashboardProps {
  children: React.ReactNode;
}

export function ClientOnlyDashboard({ children }: ClientOnlyDashboardProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return <>{children}</>;
}
'use client';

import { useEffect, useState } from 'react';
import { Center, Loader } from '@mantine/core';

interface ClientOnlyAuthProps {
  children: React.ReactNode;
}

export function ClientOnlyAuth({ children }: ClientOnlyAuthProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    );
  }

  return <>{children}</>;
}
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Center, Loader } from '@mantine/core';
import { useAuth } from '@/lib/auth/context';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'firm_admin' | 'manager' | 'bookkeeper' | 'client_portal';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading) {
      if (!user) {
        router.push('/auth');
      }
    }
  }, [user, loading, router, mounted]);

  // Show loading while mounting or checking authentication
  if (!mounted || loading) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    );
  }

  // Redirect to auth if not authenticated
  if (!user) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    );
  }

  // Check role-based access if required
  if (requiredRole && user.role !== requiredRole) {
    // For now, just show the content - in a real app you might show an access denied page
    // or redirect based on the user's actual role
  }

  return <>{children}</>;
}
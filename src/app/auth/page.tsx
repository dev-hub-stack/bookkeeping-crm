'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Center, Stack, Alert, Text, Loader } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { LoginForm } from '@/components/auth/LoginForm';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { AccountSetupForm } from '@/components/auth/AccountSetupForm';
import { useAuth } from '@/lib/auth/context';
import { getDefaultRouteForRole } from '@/lib/auth/utils';

type AuthView = 'login' | 'forgot-password' | 'reset-password' | 'account-setup' | 'success';

export default function AuthPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [currentView, setCurrentView] = useState<AuthView>('login');
  const [resetEmail, setResetEmail] = useState<string>('');

  // Redirect authenticated users to their default route
  useEffect(() => {
    if (!loading && user) {
      const defaultRoute = getDefaultRouteForRole(user.role);
      router.push(defaultRoute);
    }
  }, [user, loading, router]);

  // Show loading while checking authentication
  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <Center>
          <Loader size="lg" color="white" />
        </Center>
      </div>
    );
  }

  // Don't render auth forms if user is already authenticated
  if (user) {
    return null;
  }

  const handleForgotPassword = () => {
    setCurrentView('forgot-password');
  };

  const handleAccountSetup = () => {
    setCurrentView('account-setup');
  };

  const handleBackToLogin = () => {
    setCurrentView('login');
    setResetEmail('');
  };

  const handleResetTokenReceived = (email: string) => {
    setResetEmail(email);
    setCurrentView('reset-password');
  };

  const handleResetSuccess = () => {
    setCurrentView('success');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'login':
        return (
          <LoginForm
            onForgotPassword={handleForgotPassword}
            onAccountSetup={handleAccountSetup}
          />
        );
      
      case 'forgot-password':
        return (
          <ForgotPasswordForm
            onBack={handleBackToLogin}
            onResetTokenReceived={handleResetTokenReceived}
          />
        );
      
      case 'reset-password':
        return (
          <ResetPasswordForm
            email={resetEmail}
            onBack={handleBackToLogin}
            onSuccess={handleResetSuccess}
          />
        );
      
      case 'account-setup':
        return (
          <AccountSetupForm
            onBack={handleBackToLogin}
          />
        );
      
      case 'success':
        return (
          <Stack align="center" gap="md" style={{ maxWidth: 450, width: '100%' }}>
            <Alert icon={<IconCheck size={16} />} color="green" variant="light">
              <Text ta="center">
                Password reset successful! You can now log in with your new password.
              </Text>
            </Alert>
            <LoginForm
              onForgotPassword={handleForgotPassword}
              onAccountSetup={handleAccountSetup}
            />
          </Stack>
        );
      
      default:
        return null;
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <Container size="sm">
        <Center>
          {renderCurrentView()}
        </Center>
      </Container>
    </div>
  );
}
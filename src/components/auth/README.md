# Authentication System

This directory contains the complete authentication system for the BookkeepingCRM application.

## Components

### Core Authentication Components

- **LoginForm** - Professional login interface with demo account buttons
- **ForgotPasswordForm** - Password reset request form
- **ResetPasswordForm** - New password creation with strength validation
- **AccountSetupForm** - New user account creation with role selection
- **UserProfile** - User profile and preferences management interface
- **ProtectedRoute** - Route wrapper for authentication and role-based access control

### Authentication Context

- **AuthProvider** - React context provider for authentication state
- **useAuth** - Hook for accessing authentication context

### Mock Authentication Service

- **MockAuthService** - Complete mock authentication backend
- **Types** - TypeScript interfaces for authentication data

## Features Implemented

### ✅ Login/Logout Components
- Professional bookkeeping-themed design
- Clean, organized interface with company branding
- Demo account buttons for easy testing
- Form validation and error handling
- Loading states and user feedback

### ✅ User Role Selection
- Support for all required roles:
  - Firm Administrator
  - Manager  
  - Bookkeeper
  - Client Portal User
- Role-based badge display
- Role-specific access control

### ✅ Mock Authentication System
- Complete authentication flow simulation
- Sample user accounts for each role
- JWT-style token management with expiration
- Persistent sessions using localStorage
- Automatic token refresh capability

### ✅ Password Reset Flow
- Email-based reset request
- Secure token validation
- Password strength requirements
- Real-time strength indicator
- Complete reset confirmation

### ✅ Account Setup Flow
- New user registration
- Role selection during setup
- Password strength validation
- Email generation based on name
- Complete onboarding experience

### ✅ User Profile & Preferences
- Comprehensive user profile display
- Editable preferences including:
  - Theme selection (Light/Dark/Auto)
  - Timezone and date/time formats
  - Notification preferences (Email/Push/SMS)
  - Dashboard customization options
- Real-time preference updates
- Professional interface design

## Demo Accounts

The system includes three pre-configured demo accounts:

| Email | Password | Role | Description |
|-------|----------|------|-------------|
| admin@bookkeepingfirm.com | admin123 | Firm Admin | Full system access |
| manager@bookkeepingfirm.com | manager123 | Manager | Management features |
| bookkeeper@bookkeepingfirm.com | bookkeeper123 | Bookkeeper | Standard user access |

## Usage

### Basic Authentication

```tsx
import { useAuth } from '@/lib/auth/context';

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }
  
  return <div>Welcome, {user.firstName}!</div>;
}
```

### Protected Routes

```tsx
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

function AdminPage() {
  return (
    <ProtectedRoute requiredRole="firm_admin">
      <div>Admin-only content</div>
    </ProtectedRoute>
  );
}
```

### Authentication Pages

The main authentication interface is available at `/auth` and includes:
- Login form with demo account access
- Forgot password flow
- Account setup for new users
- Password reset confirmation

## Security Features

- Password strength validation with real-time feedback
- Token expiration and automatic refresh
- Role-based access control
- Secure password reset flow
- Session persistence across browser sessions
- Protection against common authentication vulnerabilities

## Professional Design

The authentication system follows the bookkeeping industry design standards:
- Clean, professional color scheme
- Clear typography and spacing
- Intuitive navigation and user flows
- Responsive design for all screen sizes
- Accessibility-compliant components
- Consistent with overall application theme

## Integration

The authentication system is fully integrated with:
- Next.js App Router
- Mantine UI component library
- Application layout and navigation
- Protected route system
- User preference management
- Professional bookkeeping theme

## Requirements Satisfied

This implementation satisfies the following requirements from the specification:

- **1.1** - User authentication with role-based access control
- **1.2** - Professional user interface design
- **1.3** - User role management (Firm Admin, Manager, Bookkeeper)
- **1.4** - Account setup and management flows
- **10.1** - Clean, organized interface design
- **10.2** - Professional color scheme and layout
- **10.3** - User-friendly navigation and access
- **10.4** - Customization options and preferences
- **10.5** - Intuitive user experience design
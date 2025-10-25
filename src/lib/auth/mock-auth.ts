import { User, LoginCredentials, AuthResponse, ResetPasswordRequest, ResetPasswordConfirm, AccountSetup } from './types';
import { seededRandom } from '../utils/seeded-random';
import { getConsistentNow } from '../utils/date';

// Mock user accounts for testing
const MOCK_USERS: User[] = [
  {
    id: '1',
    email: 'admin@bookkeepingfirm.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'firm_admin',
    firmId: 'firm-1',
    isActive: true,
    avatar: undefined,
    preferences: {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: {
        email: true,
        push: true,
        sms: false,
      },
      dashboard: {
        showUpcomingTasks: true,
        showRecentCommunications: true,
        maxTasksDisplay: 5,
      },
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    email: 'manager@bookkeepingfirm.com',
    firstName: 'Michael',
    lastName: 'Chen',
    role: 'manager',
    firmId: 'firm-1',
    isActive: true,
    avatar: undefined,
    preferences: {
      theme: 'light',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      notifications: {
        email: true,
        push: true,
        sms: true,
      },
      dashboard: {
        showUpcomingTasks: true,
        showRecentCommunications: true,
        maxTasksDisplay: 8,
      },
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    email: 'bookkeeper@bookkeepingfirm.com',
    firstName: 'Emily',
    lastName: 'Rodriguez',
    role: 'bookkeeper',
    firmId: 'firm-1',
    isActive: true,
    avatar: undefined,
    preferences: {
      theme: 'auto',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '24h',
      notifications: {
        email: true,
        push: false,
        sms: false,
      },
      dashboard: {
        showUpcomingTasks: true,
        showRecentCommunications: false,
        maxTasksDisplay: 3,
      },
    },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
];

// Mock password storage (in real app, this would be hashed)
const MOCK_PASSWORDS: Record<string, string> = {
  'admin@bookkeepingfirm.com': 'admin123',
  'manager@bookkeepingfirm.com': 'manager123',
  'bookkeeper@bookkeepingfirm.com': 'bookkeeper123',
};

// Mock reset tokens
const MOCK_RESET_TOKENS: Record<string, { email: string; expiresAt: Date }> = {};

export class MockAuthService {
  private static TOKEN_EXPIRY_HOURS = 8;
  private static REFRESH_TOKEN_EXPIRY_DAYS = 30;

  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const user = MOCK_USERS.find(u => u.email === credentials.email);
    const password = MOCK_PASSWORDS[credentials.email];

    if (!user || !password || password !== credentials.password) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    const token = this.generateToken();
    const refreshToken = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + this.TOKEN_EXPIRY_HOURS);

    // Store tokens in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('refresh_token', refreshToken);
      localStorage.setItem('auth_expires_at', expiresAt.toISOString());
      localStorage.setItem('current_user', JSON.stringify(user));
    }

    return {
      user,
      token,
      refreshToken,
      expiresAt,
    };
  }

  static async logout(): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Clear stored tokens
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('auth_expires_at');
      localStorage.removeItem('current_user');
    }
  }

  static async refreshToken(refreshToken: string): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (typeof window === 'undefined') {
      throw new Error('Cannot refresh token on server side');
    }

    const storedRefreshToken = localStorage.getItem('refresh_token');
    if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
      throw new Error('Invalid refresh token');
    }

    const userStr = localStorage.getItem('current_user');
    if (!userStr) {
      throw new Error('No user session found');
    }

    const user = JSON.parse(userStr) as User;
    const newToken = this.generateToken();
    const newRefreshToken = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + this.TOKEN_EXPIRY_HOURS);

    // Update stored tokens
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', newToken);
      localStorage.setItem('refresh_token', newRefreshToken);
      localStorage.setItem('auth_expires_at', expiresAt.toISOString());
    }

    return {
      user,
      token: newToken,
      refreshToken: newRefreshToken,
      expiresAt,
    };
  }

  static async requestPasswordReset(request: ResetPasswordRequest): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const user = MOCK_USERS.find(u => u.email === request.email);
    if (!user) {
      // Don't reveal if email exists for security
      return;
    }

    const resetToken = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiry

    MOCK_RESET_TOKENS[resetToken] = {
      email: request.email,
      expiresAt,
    };

    // In real app, would send email with reset link
    console.log(`Password reset token for ${request.email}: ${resetToken}`);
  }

  static async confirmPasswordReset(request: ResetPasswordConfirm): Promise<void> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const tokenData = MOCK_RESET_TOKENS[request.token];
    if (!tokenData || tokenData.expiresAt < new Date()) {
      throw new Error('Invalid or expired reset token');
    }

    // Update password
    MOCK_PASSWORDS[tokenData.email] = request.newPassword;

    // Remove used token
    delete MOCK_RESET_TOKENS[request.token];
  }

  static async setupAccount(token: string, setup: AccountSetup): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In real app, would validate setup token
    if (setup.password !== setup.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // Create new user (simplified for mock)
    const newUser: User = {
      id: getConsistentNow().toString(),
      email: `${setup.firstName.toLowerCase()}.${setup.lastName.toLowerCase()}@bookkeepingfirm.com`,
      firstName: setup.firstName,
      lastName: setup.lastName,
      role: setup.role,
      firmId: 'firm-1',
      isActive: true,
      preferences: {
        theme: 'light',
        timezone: 'America/New_York',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        notifications: {
          email: true,
          push: true,
          sms: false,
        },
        dashboard: {
          showUpcomingTasks: true,
          showRecentCommunications: true,
          maxTasksDisplay: 5,
        },
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    MOCK_USERS.push(newUser);
    MOCK_PASSWORDS[newUser.email] = setup.password;

    const authToken = this.generateToken();
    const refreshToken = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + this.TOKEN_EXPIRY_HOURS);

    // Store tokens
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', authToken);
      localStorage.setItem('refresh_token', refreshToken);
      localStorage.setItem('auth_expires_at', expiresAt.toISOString());
      localStorage.setItem('current_user', JSON.stringify(newUser));
    }

    return {
      user: newUser,
      token: authToken,
      refreshToken,
      expiresAt,
    };
  }

  static getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const userStr = localStorage.getItem('current_user');
    if (!userStr) return null;

    try {
      return JSON.parse(userStr) as User;
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    
    const token = localStorage.getItem('auth_token');
    const expiresAtStr = localStorage.getItem('auth_expires_at');
    
    if (!token || !expiresAtStr) return false;

    const expiresAt = new Date(expiresAtStr);
    return expiresAt > new Date();
  }

  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  static getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refresh_token');
  }

  private static generateToken(): string {
    return seededRandom.id() + getConsistentNow().toString(36);
  }
}
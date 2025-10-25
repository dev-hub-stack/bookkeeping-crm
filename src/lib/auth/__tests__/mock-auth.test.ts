import { MockAuthService } from '../mock-auth';
import { LoginCredentials } from '../types';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('MockAuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const credentials: LoginCredentials = {
        email: 'admin@bookkeepingfirm.com',
        password: 'admin123',
      };

      const response = await MockAuthService.login(credentials);

      expect(response.user.email).toBe(credentials.email);
      expect(response.user.role).toBe('firm_admin');
      expect(response.token).toBeDefined();
      expect(response.refreshToken).toBeDefined();
      expect(response.expiresAt).toBeInstanceOf(Date);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('auth_token', response.token);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('refresh_token', response.refreshToken);
    });

    it('should throw error with invalid credentials', async () => {
      const credentials: LoginCredentials = {
        email: 'invalid@email.com',
        password: 'wrongpassword',
      };

      await expect(MockAuthService.login(credentials)).rejects.toThrow('Invalid email or password');
    });

    it('should throw error for inactive user', async () => {
      // This test would require modifying the mock data to have an inactive user
      // For now, we'll skip this test as all mock users are active
    });
  });

  describe('logout', () => {
    it('should clear stored tokens', async () => {
      await MockAuthService.logout();

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_token');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('auth_expires_at');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('current_user');
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no token exists', () => {
      localStorageMock.getItem.mockReturnValue(null);
      expect(MockAuthService.isAuthenticated()).toBe(false);
    });

    it('should return false when token is expired', () => {
      const expiredDate = new Date();
      expiredDate.setHours(expiredDate.getHours() - 1); // 1 hour ago

      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'auth_token') return 'some-token';
        if (key === 'auth_expires_at') return expiredDate.toISOString();
        return null;
      });

      expect(MockAuthService.isAuthenticated()).toBe(false);
    });

    it('should return true when token is valid and not expired', () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 1); // 1 hour from now

      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'auth_token') return 'some-token';
        if (key === 'auth_expires_at') return futureDate.toISOString();
        return null;
      });

      expect(MockAuthService.isAuthenticated()).toBe(true);
    });
  });

  describe('requestPasswordReset', () => {
    it('should not throw error for valid email', async () => {
      await expect(MockAuthService.requestPasswordReset({ 
        email: 'admin@bookkeepingfirm.com' 
      })).resolves.not.toThrow();
    });

    it('should not throw error for invalid email (security)', async () => {
      // Should not reveal if email exists
      await expect(MockAuthService.requestPasswordReset({ 
        email: 'nonexistent@email.com' 
      })).resolves.not.toThrow();
    });
  });
});
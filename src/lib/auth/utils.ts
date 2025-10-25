import { UserRole } from './types';

/**
 * Get the default route for a user based on their role
 */
export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'firm_admin':
      return '/'; // Dashboard with admin features
    case 'manager':
      return '/'; // Dashboard with manager features
    case 'bookkeeper':
      return '/'; // Dashboard with bookkeeper features
    case 'client_portal':
      return '/client-portal'; // Client portal (not implemented yet)
    default:
      return '/';
  }
}

/**
 * Check if a user has permission to access a specific route
 */
export function hasRoutePermission(userRole: UserRole, requiredRole?: UserRole): boolean {
  if (!requiredRole) return true;
  
  // For now, exact role match is required
  // In a more complex system, you might have role hierarchies
  return userRole === requiredRole;
}

/**
 * Get user-friendly role name
 */
export function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case 'firm_admin':
      return 'Firm Administrator';
    case 'manager':
      return 'Manager';
    case 'bookkeeper':
      return 'Bookkeeper';
    case 'client_portal':
      return 'Client';
    default:
      return 'User';
  }
}
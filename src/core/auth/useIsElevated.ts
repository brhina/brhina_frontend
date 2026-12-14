import { useAuthStore } from './auth.store';
import { isValidPermission } from './permissions.constants';

/**
 * Returns true when the current authenticated user holds administrative
 * privileges (`isAdmin`) or at least one explicit RBAC permission.
 */
export function useIsElevated(): boolean {
  const { user, isAuthenticated } = useAuthStore();
  return Boolean(
    isAuthenticated &&
      user &&
      (user.isAdmin ||
        (Array.isArray(user.permissions) && user.permissions.some(isValidPermission))),
  );
}

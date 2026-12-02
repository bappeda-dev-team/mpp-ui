type WorkspaceRole = 'admin_ipp' | 'super_admin';
export type AccessStatus = 401 | 403;

type WorkspaceToken = {
  accessToken?: string;
  expiresAt?: string;
  role?: string;
};

export function workspaceRoleForPath(pathname: string): WorkspaceRole | null {
  const [, root, apiWorkspace] = pathname.split('/');
  switch (root === 'api' ? apiWorkspace : root) {
    case 'admin-ipp':
      return 'admin_ipp';
    case 'super-admin':
      return 'super_admin';
    default:
      return null;
  }
}

export function hasActiveAccessToken<T extends WorkspaceToken>(
  token: T | null,
): token is T & { accessToken: string } {
  return Boolean(
    token?.accessToken?.trim() &&
    (!token.expiresAt || Date.parse(token.expiresAt) > Date.now()),
  );
}

export function workspaceAccessStatus(
  token: WorkspaceToken | null,
  requiredRole: WorkspaceRole,
): AccessStatus | null {
  if (!hasActiveAccessToken(token)) return 401;
  return token.role === requiredRole ? null : 403;
}

export function accessNoticePath(status: AccessStatus, callbackUrl: string) {
  return `/akses-terbatas?${new URLSearchParams({ status: String(status), callbackUrl })}`;
}

export const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  admin_ipp: 'Admin IPP',
  operator: 'Operator',
  supervisor: 'Supervisor',
};

export function roleDestination(role: string | null | undefined): string {
  switch (role) {
    case 'super_admin':
      return '/super-admin';
    case 'admin_ipp':
      return '/admin-ipp';
    default:
      return '/';
  }
}

export function safeCallbackUrl(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\\r\n\t]/.test(value)
  ) {
    return null;
  }
  return value;
}

export function loginPath(callbackUrl?: string | null) {
  const params = new URLSearchParams({ reauth: '1' });
  const callback = safeCallbackUrl(callbackUrl);
  if (callback) params.set('callbackUrl', callback);
  return `/login?${params}`;
}

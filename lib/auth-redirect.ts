export const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  admin_opd: 'Admin IPP',
  operator: 'Operator',
  supervisor: 'Supervisor',
};

export function roleDestination(role: string | null | undefined): string {
  switch (role) {
    case 'super_admin':
      return '/super-admin';
    case 'admin_opd':
      return '/admin-opd';
    default:
      return '/';
  }
}

export function safeCallbackUrl(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

import { getToken } from 'next-auth/jwt';
import { NextResponse, type NextRequest } from 'next/server';
import {
  accessNoticePath,
  workspaceAccessStatus,
  workspaceRoleForPath,
} from '@/lib/workspace-access';

// pengganti middleware di next js versi 16
export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiredRole = workspaceRoleForPath(pathname);
  if (!requiredRole) return NextResponse.next();

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const status = workspaceAccessStatus(token, requiredRole);
  if (!status) return NextResponse.next();

  const headers = { 'Cache-Control': 'private, no-store' };
  if (
    pathname.startsWith('/api/') ||
    (request.method !== 'GET' && request.method !== 'HEAD')
  ) {
    return NextResponse.json(
      {
        success: false,
        message: status === 401 ? 'Anda belum login.' : 'Akses ditolak.',
      },
      { status, headers },
    );
  }

  const noticeUrl = new URL(
    accessNoticePath(status, pathname + search),
    request.url,
  );
  return NextResponse.rewrite(noticeUrl, { headers });
}

export const config = {
  matcher: [
    '/super-admin/:path*',
    '/admin-ipp/:path*',
    '/api/super-admin/:path*',
    '/api/admin-ipp/:path*',
  ],
};

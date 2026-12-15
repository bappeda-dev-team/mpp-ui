import { cookies } from 'next/headers';
import { getDetailPendaftaran } from '@/services/antrian.service';
import {
  readRegistrationCookie,
  registrationCookieName,
  registrationCookieOptions,
} from '../../registration-cookie';

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const code = readRegistrationCookie(
    cookieStore.get(registrationCookieName)?.value,
  );
  if (!code)
    return new Response(null, {
      status: 204,
      headers: { 'Cache-Control': 'private, no-store' },
    });

  const response = await getDetailPendaftaran(code, request.signal);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.set(registrationCookieName, '', {
    ...registrationCookieOptions,
    maxAge: 0,
  });
  return new Response(null, {
    status: 204,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

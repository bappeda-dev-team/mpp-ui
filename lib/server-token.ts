import { cookies } from 'next/headers';
import { getToken } from 'next-auth/jwt';

export async function getServerToken() {
  const cookieStore = await cookies();

  return getToken({
    req: { cookies: cookieStore } as never,
    secret: process.env.NEXTAUTH_SECRET,
  });
}

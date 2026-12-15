import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

export const registrationCookieName = 'myko-registration';
export const registrationCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/myko/pendaftaran/detail',
} as const;

function sign(code: string, secret: string) {
  return createHmac('sha256', secret)
    .update('myko-registration:')
    .update(code)
    .digest('hex');
}

export function createRegistrationCookie(code: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret || !/^[\x21-\x7e]{1,200}$/.test(code)) return null;

  return `${Buffer.from(code).toString('base64url')}.${sign(code, secret)}`;
}

export function readRegistrationCookie(value?: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret || !value) return null;

  const match = value.match(/^([\w-]{1,268})\.([a-f0-9]{64})$/);
  if (!match) return null;

  const code = Buffer.from(match[1], 'base64url').toString('utf8');
  if (!/^[\x21-\x7e]{1,200}$/.test(code)) return null;

  return timingSafeEqual(
    Buffer.from(match[2], 'hex'),
    Buffer.from(sign(code, secret), 'hex'),
  )
    ? code
    : null;
}

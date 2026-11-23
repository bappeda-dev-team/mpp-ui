import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id?: string;
      role?: string;
      kodeIpp?: string | null;
    } & DefaultSession['user'];
    accessToken?: string;
    tokenType?: string;
    expiresAt?: string;
    loketId?: string | null;
    nomorLoket?: string | null;
    jamMasuk?: string | null;
  }

  interface User {
    role?: string;
    kodeIpp?: string | null;
    accessToken?: string;
    tokenType?: string;
    expiresAt?: string;
    loketId?: string | null;
    nomorLoket?: string | null;
    jamMasuk?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: string;
    kodeIpp?: string | null;
    accessToken?: string;
    tokenType?: string;
    expiresAt?: string;
    loketId?: string | null;
    nomorLoket?: string | null;
    jamMasuk?: string | null;
  }
}

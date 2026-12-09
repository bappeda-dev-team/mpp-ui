import type { DefaultSession } from 'next-auth';
import type { UserAccount } from '@/app/myko/antrian/comp/types';

declare module 'next-auth' {
  interface Session {
    user: {
      id?: string;
      role?: string;
      kodeIpp?: string | null;
      citizenAccount?: UserAccount;
    } & DefaultSession['user'];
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
    citizenAccount?: UserAccount;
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
    citizenAccount?: UserAccount;
  }
}

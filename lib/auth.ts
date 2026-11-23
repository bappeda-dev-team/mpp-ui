import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const baseUrl =
  process.env.MPP_API_BASE_URL ?? 'https://layananmpp-be-png.zeabur.app';

function basicAuthHeader() {
  const username = process.env.MPP_API_BASIC_USERNAME;
  const password = process.env.MPP_API_BASIC_PASSWORD;

  if (!username || !password) return undefined;
  return `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
}

type LoginResponse = {
  success?: boolean;
  data?: {
    accessToken?: string;
    tokenType?: string;
    expiresAt?: string;
    user?: {
      id?: string;
      nama?: string;
      role?: string;
      kodeIpp?: string | null;
    };
    loketId?: string | null;
    nomorLoket?: string | null;
    jamMasuk?: string | null;
  };
};

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Kredensial',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Kata sandi', type: 'password' },
        captchaId: { label: 'Captcha ID', type: 'text' },
        captchaAnswer: { label: 'Kode captcha', type: 'text' },
      },
      async authorize(credentials) {
        if (
          !credentials?.email ||
          !credentials.password ||
          !credentials.captchaId ||
          !credentials.captchaAnswer
        ) {
          return null;
        }

        const headers: Record<string, string> = {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        };
        const authorization = basicAuthHeader();
        if (authorization) headers.Authorization = authorization;

        let response: Response;
        try {
          response = await fetch(`${baseUrl}/api/v1/auth/login`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
              captcha_id: credentials.captchaId,
              captcha_answer: credentials.captchaAnswer,
            }),
            cache: 'no-store',
          });
        } catch {
          throw new Error('Tidak dapat menghubungi layanan autentikasi.');
        }

        const body = (await response
          .json()
          .catch(() => null)) as LoginResponse | null;
        const data = body?.data;

        if (
          !response.ok ||
          !body?.success ||
          !data?.accessToken ||
          !data.user?.id
        ) {
          return null;
        }

        return {
          id: data.user.id,
          name: data.user.nama ?? null,
          email: credentials.email,
          role: data.user.role,
          kodeIpp: data.user.kodeIpp ?? null,
          accessToken: data.accessToken,
          tokenType: data.tokenType,
          expiresAt: data.expiresAt,
          loketId: data.loketId ?? null,
          nomorLoket: data.nomorLoket ?? null,
          jamMasuk: data.jamMasuk ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.kodeIpp = user.kodeIpp;
        token.accessToken = user.accessToken;
        token.tokenType = user.tokenType;
        token.expiresAt = user.expiresAt;
        token.loketId = user.loketId;
        token.nomorLoket = user.nomorLoket;
        token.jamMasuk = user.jamMasuk;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.id as string | undefined,
        role: token.role as string | undefined,
        kodeIpp: (token.kodeIpp as string | null | undefined) ?? null,
      };
      session.accessToken = token.accessToken as string | undefined;
      session.tokenType = token.tokenType as string | undefined;
      session.expiresAt = token.expiresAt as string | undefined;
      session.loketId = (token.loketId as string | null | undefined) ?? null;
      session.nomorLoket = (token.nomorLoket as string | null | undefined) ?? null;
      session.jamMasuk = (token.jamMasuk as string | null | undefined) ?? null;
      return session;
    },
  },
};

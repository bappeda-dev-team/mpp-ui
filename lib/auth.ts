import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { loginUser } from '@/services/auth.service';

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

        const result = await loginUser({
          email: credentials.email,
          password: credentials.password,
          captchaId: credentials.captchaId,
          captchaAnswer: credentials.captchaAnswer,
        });

        if (!result) return null;

        return {
          id: result.user.id,
          name: result.user.nama ?? null,
          email: credentials.email,
          role: result.user.role,
          kodeIpp: result.user.kodeIpp ?? null,
          accessToken: result.accessToken,
          tokenType: result.tokenType,
          expiresAt: result.expiresAt,
          loketId: result.loketId ?? null,
          nomorLoket: result.nomorLoket ?? null,
          jamMasuk: result.jamMasuk ?? null,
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
      return session;
    },
  },
};

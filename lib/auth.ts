import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { z } from 'zod';
import { hasActiveAccessToken } from '@/lib/workspace-access';
import { loginUser } from '@/services/auth.service';
import { loginMyko } from '@/services/myko-auth.service';

const credentialFields = {
  email: { label: 'Email', type: 'email' },
  password: { label: 'Kata sandi', type: 'password' },
  captchaId: { label: 'Captcha ID', type: 'text' },
  captchaAnswer: { label: 'Kode captcha', type: 'text' },
};

const citizenCredentialsSchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1),
  captchaId: z.string().trim().min(1),
  captchaAnswer: z.string().trim().min(1).max(8),
});

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Kredensial',
      credentials: credentialFields,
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
    CredentialsProvider({
      id: 'user-credentials',
      name: 'Akun warga',
      credentials: credentialFields,
      async authorize(credentials) {
        const parsed = citizenCredentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new Error(
            'Format data login warga tidak valid. Periksa isian Anda.',
          );
        }

        const result = await loginMyko({
          email: parsed.data.email,
          password: parsed.data.password,
          captcha_id: parsed.data.captchaId,
          captcha_answer: parsed.data.captchaAnswer,
        });

        return {
          id: result.id,
          name: result.profile.nama,
          email: result.profile.email,
          role: 'citizen',
          accessToken: result.accessToken,
          tokenType: result.tokenType,
          expiresAt: result.expiresAt,
          citizenAccount: result.profile,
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
        token.citizenAccount = user.citizenAccount;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.id as string | undefined,
        role: token.role as string | undefined,
        kodeIpp: (token.kodeIpp as string | null | undefined) ?? null,
        citizenAccount:
          token.role === 'citizen' && hasActiveAccessToken(token)
            ? token.citizenAccount
            : undefined,
      };
      return session;
    },
  },
};

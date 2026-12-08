import 'server-only';

import type { JWT } from 'next-auth/jwt';
import { workspaceAccessStatus } from '@/lib/workspace-access';
import type { ApiResponse } from '@/types/api-response.type';
import type { Pegawai } from '@/types/pegawai.type';

type IdentityInput = { nip: string } | { hash: string };
type IdentityToken = Pick<
  JWT,
  'accessToken' | 'tokenType' | 'expiresAt' | 'role'
> | null;

export type PegawaiIdentity = Pick<
  Pegawai,
  'id' | 'nama' | 'nip' | 'email' | 'role'
>;

export function requestPegawaiIdentity(
  input: IdentityInput,
  token: IdentityToken,
) {
  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

  const endpoint = 'nip' in input ? 'decrypt' : 'hash/read';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (token?.accessToken) {
    headers.Authorization = `${token.tokenType ?? 'Bearer'} ${token.accessToken}`;
  }

  return fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
    cache: 'no-store',
  });
}

async function readIdentityValue(input: IdentityInput, token: IdentityToken) {
  try {
    const response = await requestPegawaiIdentity(input, token);
    if (!response.ok) return null;

    const result = (await response.json()) as ApiResponse<unknown> | null;
    return result?.success && typeof result.data === 'string'
      ? result.data
      : null;
  } catch {
    return null;
  }
}

export async function readAdminIppPegawaiIdentities(
  employees: Pegawai[],
  kodeIpp: string | null | undefined,
  token: IdentityToken,
): Promise<PegawaiIdentity[]> {
  if (!kodeIpp || workspaceAccessStatus(token, 'admin_ipp')) return [];

  return Promise.all(
    employees
      .filter((employee) => employee.kodeIpp === kodeIpp)
      .map(async (employee) => {
        const [nip, email] = await Promise.all([
          employee.nip?.startsWith('enc1:')
            ? readIdentityValue({ nip: employee.nip }, token)
            : employee.nip,
          employee.email?.startsWith('h1:')
            ? readIdentityValue({ hash: employee.email }, token)
            : employee.email,
        ]);

        return {
          id: employee.id,
          nama: employee.nama,
          role: employee.role,
          nip: nip ?? '',
          email,
        };
      }),
  );
}

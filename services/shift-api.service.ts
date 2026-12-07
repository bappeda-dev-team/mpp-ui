import type { ZodType } from 'zod';
import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';
import type { ApiResponse } from '@/types/api-response.type';

export async function requestShiftApi<T>(
  endpoint: 'shift-hari' | 'shift' | 'penugasan',
  schema: ZodType<T>,
  fallbackMessage: string,
  {
    body,
    searchParams,
  }: { body?: object; searchParams?: URLSearchParams } = {},
): Promise<T> {
  const token = await getServerToken();
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status === 401 || !token?.accessToken) {
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  if (status === 403) {
    throw new Error('Akun Anda tidak memiliki akses ke penugasan shift.');
  }

  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `${token.tokenType ?? 'Bearer'} ${token.accessToken}`,
  };
  const request: RequestInit = { headers, cache: 'no-store' };
  if (body) {
    request.method = 'POST';
    headers['Content-Type'] = 'application/json';
    request.body = JSON.stringify(body);
  }

  let response: Response;
  try {
    const url = new URL(`/api/v1/admin/${endpoint}`, baseUrl);
    if (searchParams) url.search = searchParams.toString();
    response = await fetch(url, request);
  } catch {
    throw new Error(fallbackMessage);
  }

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<unknown> | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || fallbackMessage);
  }

  const parsed = schema.safeParse(result.data);
  if (!parsed.success) throw new Error(fallbackMessage);
  return parsed.data;
}

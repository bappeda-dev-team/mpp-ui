import { z, type ZodType } from 'zod';
import { getServerToken } from '@/lib/server-token';
import { workspaceAccessStatus } from '@/lib/workspace-access';
import type { ApiResponse } from '@/types/api-response.type';

const loketDetailsSchema = z.object({
  namaIpp: z.string(),
  kodeGerai: z.string(),
  nomorLoket: z.string(),
});
const loketSchema = loketDetailsSchema.extend({ loketId: z.string() });

export type Loket = z.infer<typeof loketSchema>;

type CreateLoketInput = { nomor_loket: string };

async function requestLoket<T>(
  schema: ZodType<T>,
  fallbackMessage: string,
  input?: CreateLoketInput,
): Promise<T> {
  const token = await getServerToken();
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status === 401 || !token?.accessToken) {
    throw new Error('Sesi berakhir. Silakan masuk kembali.');
  }
  if (status === 403)
    throw new Error('Akun Anda tidak memiliki akses ke loket.');

  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');

  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `${token.tokenType ?? 'Bearer'} ${token.accessToken}`,
  };
  const request: RequestInit = { headers, cache: 'no-store' };
  if (input) {
    request.method = 'POST';
    headers['Content-Type'] = 'application/json';
    request.body = JSON.stringify({
      nomor_loket: input.nomor_loket,
    });
  }

  let response: Response;
  try {
    response = await fetch(new URL('/api/v1/admin/loket', baseUrl), request);
  } catch {
    throw new Error(fallbackMessage);
  }

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<unknown> | null;
  if (!response.ok || !result?.success)
    throw new Error(result?.message || fallbackMessage);

  const parsed = schema.safeParse(result.data);
  if (!parsed.success) throw new Error(fallbackMessage);
  return parsed.data;
}

export function getLokets() {
  return requestLoket(z.array(loketSchema), 'Gagal memuat daftar loket.');
}

export function createLoket(input: CreateLoketInput) {
  return requestLoket(loketDetailsSchema, 'Gagal menambah loket.', input);
}

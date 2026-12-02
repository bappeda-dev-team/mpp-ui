import { getServerToken } from '@/lib/server-token';
import { hasActiveAccessToken } from '@/lib/workspace-access';
import type { ApiResponse } from '@/types/api-response.type';
import type {
  CreateAdminIppInput,
  CreateOperatorInput,
  CreatedPegawai,
  Pegawai,
} from '@/types/pegawai.type';

export class PegawaiApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function requestPegawai<T>(
  method: 'GET' | 'POST',
  body?: object,
): Promise<T> {
  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const token = await getServerToken();
  if (!hasActiveAccessToken(token)) {
    throw new PegawaiApiError(401, 'Sesi berakhir. Silakan masuk kembali.');
  }
  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `${token.tokenType ?? 'Bearer'} ${token.accessToken}`,
  };
  const request: RequestInit = { method, headers, cache: 'no-store' };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
    request.body = JSON.stringify(body);
  }

  const response = await fetch(
    new URL('/api/v1/admin/pegawai', baseUrl),
    request,
  );
  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !result?.success || result.data == null) {
    throw new PegawaiApiError(
      response.ok ? (result?.statusCode ?? response.status) : response.status,
      result?.message || `Permintaan pegawai gagal (${response.status}).`,
    );
  }

  return result.data;
}

export function getOperators() {
  return requestPegawai<Pegawai[]>('GET');
}

export function createOperator({
  nama,
  email,
  nip,
  password,
}: CreateOperatorInput) {
  return requestPegawai<CreatedPegawai<'operator'>>('POST', {
    nama,
    email,
    nip,
    password,
  });
}

export function createAdminIpp({
  nama,
  email,
  nip = '',
  password,
  kodeIpp,
}: CreateAdminIppInput) {
  return requestPegawai<CreatedPegawai<'admin_ipp'>>('POST', {
    nama,
    email,
    nip,
    password,
    kode_ipp: kodeIpp,
  });
}

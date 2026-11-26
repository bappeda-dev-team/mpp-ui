import { getServerToken } from '@/lib/server-token';
import type { ApiResponse } from '@/types/api-response.type';
import type {
  CreateAdminIppInput,
  CreateOperatorInput,
  CreatedPegawai,
  Pegawai,
} from '@/types/pegawai.type';

async function requestPegawai<T>(
  method: 'GET' | 'POST',
  body?: object,
): Promise<T> {
  const baseUrl = process.env.MPP_API_BASE_URL;
  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi.');
  }

  const token = await getServerToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token?.accessToken) {
    headers.Authorization = `${token.tokenType ?? 'Bearer'} ${token.accessToken}`;
  }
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
    throw new Error(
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

'use client';

import { useCallback, useState } from 'react';
import type {
  ApiResponse,
  CreatePengunjungInput,
  Pengunjung,
  UpdatePengunjungInput,
} from '@/app/myko/antrian/comp/types/index';

const DEFAULT_ENDPOINT = '/api/pengunjung';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type PengunjungRequestOptions = {
  signal?: AbortSignal;
  headers?: HeadersInit;
};

export type UsePengunjungOptions = {
  endpoint?: string;
};

export function usePengunjung(options: UsePengunjungOptions = {}) {
  const endpoint = options.endpoint ?? DEFAULT_ENDPOINT;
  const [data, setData] = useState<Pengunjung | null>(null);
  const [list, setList] = useState<Pengunjung[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(
    async <T,>(
      method: HttpMethod,
      path = '',
      body?: unknown,
      requestOptions: PengunjungRequestOptions = {},
    ): Promise<ApiResponse<T>> => {
      const base = endpoint.replace(/\/$/, '');
      const suffix = path.replace(/^\//, '');
      const url = suffix ? `${base}/${suffix}` : base;
      const headers = new Headers(requestOptions.headers);
      if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: requestOptions.signal,
        });
        const payload = (await response.json()) as ApiResponse<T>;
        if (!response.ok || payload.success === false) {
          throw new Error(payload.message || `Request ${method} gagal (${response.status})`);
        }
        return payload;
      } catch (caught) {
        const error = caught instanceof Error ? caught : new Error('Request pengunjung gagal');
        setError(error.message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [endpoint],
  );

  const get = useCallback(
    async (requestOptions?: PengunjungRequestOptions) => {
      const response = await request<Pengunjung[]>('GET', '', undefined, requestOptions);
      setList(response.data);
      return response;
    },
    [request],
  );

  const getById = useCallback(
    async (id: string, requestOptions?: PengunjungRequestOptions) => {
      const response = await request<Pengunjung>('GET', id, undefined, requestOptions);
      setData(response.data);
      return response;
    },
    [request],
  );

  const post = useCallback(
    async (payload: CreatePengunjungInput, requestOptions?: PengunjungRequestOptions) => {
      const response = await request<Pengunjung>('POST', '', payload, requestOptions);
      setData(response.data);
      return response;
    },
    [request],
  );

  const put = useCallback(
    async (
      id: string,
      payload: UpdatePengunjungInput,
      requestOptions?: PengunjungRequestOptions,
    ) => {
      const response = await request<Pengunjung>('PUT', id, payload, requestOptions);
      setData(response.data);
      return response;
    },
    [request],
  );

  const remove = useCallback(
    async (id: string, requestOptions?: PengunjungRequestOptions) => {
      const response = await request<null>('DELETE', id, undefined, requestOptions);
      setData(null);
      return response;
    },
    [request],
  );

  return {
    endpoint,
    data,
    list,
    loading,
    error,
    get,
    getById,
    post,
    put,
    remove,
    getPengunjung: get,
    getPengunjungById: getById,
    createPengunjung: post,
    updatePengunjung: put,
    deletePengunjung: remove,
  };
}

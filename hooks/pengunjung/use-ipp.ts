'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse } from '@/app/myko/antrian/comp/types/index';
import type { IppFindall } from '@/app/myko/antrian/comp/types/ipp';

export type UseIppOptions = {
  username?: string;
  password?: string;
  baseUrl?: string;
  path?: string;
};

export function useIpp(options: UseIppOptions = {}) {
  const {
    username = process.env.MPP_API_BASIC_USERNAME,
    password = process.env.MPP_API_BASIC_PASSWORD,
    baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? '',
    path = "/ipp",
    // baseUrl = process.env.MPP_API_BASE_URL ?? '',
    // path = "/api/v1/ipp",
  } = options;

  if (!baseUrl) {
    throw new Error('MPP_API_BASE_URL belum dikonfigurasi. TIDAK ADA');
  }

  const [data, setData] = useState<IppFindall[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIpp = useCallback(
    async (signal?: AbortSignal): Promise<IppFindall[]> => {
      setLoading(true);
      setError(null);

      try {
        const authorization = `Basic ${btoa(`${username}:${password}`)}`;
        const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
          headers: { Authorization: authorization },
          signal,
        });
        if (!response.ok) throw new Error(`Gagal memuat IPP (${response.status})`);

        const payload = (await response.json()) as ApiResponse<IppFindall[]>;
        if (!payload.success) throw new Error(payload.message || 'Gagal memuat IPP');

        setData(payload.data);
        return payload.data;
      } catch (caught) {
        if (signal?.aborted) return [];
        setError(caught instanceof Error ? caught.message : 'Gagal memuat IPP');
        return [];
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [username, password, baseUrl, path],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchIpp(controller.signal);
    return () => controller.abort();
  }, [fetchIpp]);

  return { data, loading, error, refetch: fetchIpp };
}

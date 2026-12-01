'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse } from '@/app/myko/antrian/comp/types/index';
import { JenisLayananFindall } from '@/app/myko/antrian/comp/types/jenis-layanan';

export type UseIppOptions = {
  username?: string;
  password?: string;
  baseUrl?: string;
  path?: string;
  tanggal?: string;
};

export function useJenisLayanan(id: string, options: UseIppOptions = {}) {
  const {
    username = process.env.MPP_API_BASIC_USERNAME,
    password = process.env.MPP_API_BASIC_PASSWORD,
    baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? '',
    tanggal = '',
    // baseUrl = process.env.NEXTAUTH_URL ?? '',
  } = options;

  const [data, setData] = useState<JenisLayananFindall[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIpp = useCallback(
    async (signal?: AbortSignal): Promise<JenisLayananFindall[]> => {
      setLoading(true);
      setError(null);

      try {
        const authorization = `Basic ${btoa(`${username}:${password}`)}`;
        const query = tanggal ? `?tanggal=${encodeURIComponent(tanggal)}` : '';
        const response = await fetch(`${baseUrl}/ipp/${id}/jenis-layanan${query}`, {
          headers: { Authorization: authorization },
          signal,
        });
        if (!response.ok) throw new Error(`Gagal memuat IPP (${response.status})`);

        const payload = (await response.json()) as ApiResponse<JenisLayananFindall[]>;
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
    [username, password, baseUrl, id, tanggal],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchIpp(controller.signal);
    return () => controller.abort();
  }, [fetchIpp]);

  return { data, loading, error, refetch: fetchIpp };
}

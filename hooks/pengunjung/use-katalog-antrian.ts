'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse } from '@/types/api-response.type';

export function useKatalogAntrian<T>(path: string, label: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(
    async (signal?: AbortSignal): Promise<T[]> => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/myko${path}`, { signal });
        const result = (await response.json()) as ApiResponse<T[]>;
        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(
            result.message || `Gagal memuat ${label} (${response.status}).`,
          );
        }
        if (signal?.aborted) return [];
        setData(result.data);
        return result.data;
      } catch (caught) {
        if (signal?.aborted) return [];
        setError(
          caught instanceof Error ? caught.message : `Gagal memuat ${label}.`,
        );
        return [];
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [path, label],
  );

  useEffect(() => {
    const controller = new AbortController();
    void refetch(controller.signal);
    return () => controller.abort();
  }, [refetch]);

  return { data, loading, error, refetch };
}

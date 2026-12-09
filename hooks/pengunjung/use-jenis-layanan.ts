'use client';

import type { JenisLayananFindall } from '@/app/myko/antrian/comp/types/jenis-layanan';
import { useKatalogAntrian } from './use-katalog-antrian';

export function useJenisLayanan(
  id: string,
  { tanggal = '' }: { tanggal?: string } = {},
) {
  const query = tanggal ? `?${new URLSearchParams({ tanggal })}` : '';
  return useKatalogAntrian<JenisLayananFindall>(
    `/ipp/${encodeURIComponent(id)}/jenis-layanan${query}`,
    'jenis layanan',
  );
}

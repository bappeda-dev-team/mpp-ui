'use client';

import type { LayananFindall } from '@/app/myko/antrian/comp/types/layanan';
import { useKatalogAntrian } from './use-katalog-antrian';

export function useLayanan(id: string) {
  return useKatalogAntrian<LayananFindall>(
    `/jenis-layanan/${encodeURIComponent(id)}/layanan`,
    'daftar layanan',
  );
}

'use client';

import type { IppFindall } from '@/app/myko/antrian/comp/types/ipp';
import { useKatalogAntrian } from './use-katalog-antrian';

export function useIpp() {
  return useKatalogAntrian<IppFindall>('/ipp', 'daftar IPP');
}

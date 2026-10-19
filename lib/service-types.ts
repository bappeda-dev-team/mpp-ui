import { agencies } from '@/lib/mpp-data';

export type ServiceType = {
  id: string;
  opdId: string;
  code: string;
  name: string;
};

const opdCodes: Record<string, string> = {
  disdukcapil: 'OPD-001',
  dpmptsp: 'OPD-002',
  bapenda: 'OPD-003',
  dinkes: 'OPD-004',
  bpjs: 'OPD-005',
  helpdesk: 'OPD-006',
};

export const masterOpds = agencies.map((agency) => ({
  id: opdCodes[agency.id],
  name: agency.name,
}));

export const initialServiceTypes: ServiceType[] = [
  {
    id: 'JL-001',
    opdId: 'OPD-001',
    code: 'ADM-001',
    name: 'Administrasi Kependudukan',
  },
  {
    id: 'JL-002',
    opdId: 'OPD-002',
    code: 'IZN-001',
    name: 'Perizinan Berusaha',
  },
  { id: 'JL-003', opdId: 'OPD-003', code: 'PJK-001', name: 'Pajak Daerah' },
  {
    id: 'JL-004',
    opdId: 'OPD-002',
    code: 'BGN-001',
    name: 'Perizinan Bangunan',
  },
  {
    id: 'JL-005',
    opdId: 'OPD-004',
    code: 'KES-001',
    name: 'Perizinan Kesehatan',
  },
  {
    id: 'JL-006',
    opdId: 'OPD-005',
    code: 'JKN-001',
    name: 'Jaminan Kesehatan',
  },
  {
    id: 'JL-007',
    opdId: 'OPD-006',
    code: 'DIG-001',
    name: 'Pendampingan Digital',
  },
];

export function validateServiceTypes(value: unknown): value is ServiceType[] {
  if (!Array.isArray(value)) return false;
  const ids = new Set<string>();
  const codes = new Set<string>();
  const names = new Set<string>();
  return value.every((item: unknown) => {
    if (!item || typeof item !== 'object') return false;
    const record = item as Record<string, unknown>;
    if (
      typeof record.id !== 'string' ||
      !record.id.trim() ||
      typeof record.code !== 'string' ||
      !record.code.trim() ||
      typeof record.name !== 'string' ||
      !record.name.trim() ||
      typeof record.opdId !== 'string' ||
      !masterOpds.some((opd) => opd.id === record.opdId)
    )
      return false;
    const code = record.code.trim().toLowerCase();
    const name = `${record.opdId}:${record.name.trim().toLowerCase()}`;
    if (ids.has(record.id) || codes.has(code) || names.has(name)) return false;
    ids.add(record.id);
    codes.add(code);
    names.add(name);
    return true;
  });
}

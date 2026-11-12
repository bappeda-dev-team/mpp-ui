import { agencies } from './mpp-data.ts';

export type ServiceType = {
  id: string;
  opdId: string;
  code: string;
  name: string;
};

const opdCodes: Record<string, string> = {
  disdukcapil: 'IPP-001',
  dpmptsp: 'IPP-002',
  bapenda: 'IPP-003',
  dinkes: 'IPP-004',
  bpjs: 'IPP-005',
  helpdesk: 'IPP-006',
};

export const masterOpds = agencies.map((agency) => ({
  id: opdCodes[agency.id],
  name: agency.name,
}));

export const initialServiceTypes: ServiceType[] = [
  {
    id: 'JL-001',
    opdId: 'IPP-001',
    code: 'ADM-001',
    name: 'Kependudukan',
  },
  {
    id: 'JL-002',
    opdId: 'IPP-002',
    code: 'IZN-001',
    name: 'Perizinan Berusaha',
  },
  { id: 'JL-003', opdId: 'IPP-003', code: 'PJK-001', name: 'Pajak Daerah' },
  {
    id: 'JL-004',
    opdId: 'IPP-002',
    code: 'BGN-001',
    name: 'Perizinan Bangunan',
  },
  {
    id: 'JL-005',
    opdId: 'IPP-004',
    code: 'KES-001',
    name: 'Perizinan Kesehatan',
  },
  {
    id: 'JL-006',
    opdId: 'IPP-005',
    code: 'JKN-001',
    name: 'Jaminan Kesehatan',
  },
  {
    id: 'JL-007',
    opdId: 'IPP-006',
    code: 'DIG-001',
    name: 'Pendampingan Digital',
  },
  {
    id: 'JL-008',
    opdId: 'IPP-001',
    code: 'CTS-001',
    name: 'Catatan Sipil',
  },
];

export function mergeServiceTypeDefaults(
  items: ServiceType[],
  deletedDefaultIds: readonly string[] = [],
): ServiceType[] {
  const existingCivilType = items.some((item) => item.id === 'JL-008');
  const migrated = items.map((item) =>
    item.id === 'JL-001' && item.name === 'Administrasi Kependudukan'
      ? { ...item, name: 'Kependudukan' }
      : !existingCivilType &&
          item.opdId === 'IPP-001' &&
          (item.name === 'Catatan Sipil' ||
            (item.code === 'SPL-001' &&
              item.name === 'Pelayanan Pencatatan Sipil'))
        ? { ...item, id: 'JL-008', name: 'Catatan Sipil' }
        : item,
  );
  // Keep saved additions and edits while introducing the new dummy category.
  for (const item of initialServiceTypes) {
    if (
      !deletedDefaultIds.includes(item.id) &&
      !migrated.some((saved) => saved.id === item.id)
    )
      migrated.push(item);
  }
  return migrated;
}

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

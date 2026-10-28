import {
  initialServiceCatalog,
  removeCatalogServices,
  saveCatalogService,
  type ServiceCatalog,
  type ServiceRecord,
  type ServiceSchedule,
  type ServiceStandard,
} from './service-catalog.ts';
import { procedureText, stagesToProcedure } from './standard-procedure.ts';

export type ServiceStatus = 'pending' | 'approved' | 'rejected';
export type ManagedServiceCatalog = ServiceCatalog & {
  statuses: Record<string, ServiceStatus>;
};

export const initialManagedServiceCatalog: ManagedServiceCatalog = {
  ...initialServiceCatalog,
  statuses: Object.fromEntries(
    initialServiceCatalog.services.map((service) => [service.id, 'pending']),
  ),
};

const statuses = new Set<ServiceStatus>(['pending', 'approved', 'rejected']);

export function isManagedServiceCatalog(
  value: unknown,
): value is ManagedServiceCatalog {
  if (!value || typeof value !== 'object') return false;
  const data = value as Record<string, unknown>;
  if (
    !Array.isArray(data.services) ||
    !Array.isArray(data.standards) ||
    !Array.isArray(data.schedules) ||
    !data.statuses ||
    typeof data.statuses !== 'object' ||
    Array.isArray(data.statuses)
  )
    return false;

  const serviceIds = new Set<string>();
  for (const item of data.services) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id ||
      serviceIds.has(item.id) ||
      typeof item.serviceTypeId !== 'string' ||
      typeof item.serviceName !== 'string' ||
      typeof item.description !== 'string' ||
      !Number.isInteger(item.quota) ||
      typeof item.opensAt !== 'string' ||
      typeof item.closesAt !== 'string' ||
      !Number.isInteger(item.estimatedDuration)
    )
      return false;
    serviceIds.add(item.id);
  }

  const uniqueStandards = new Set<string>();
  const standardsByService = new Set<string>();
  for (const item of data.standards) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      uniqueStandards.has(item.id) ||
      standardsByService.has(item.serviceId) ||
      !serviceIds.has(item.serviceId) ||
      typeof item.procedure !== 'string' ||
      !procedureText(item.procedure)
    )
      return false;
    uniqueStandards.add(item.id);
    standardsByService.add(item.serviceId);
  }
  if (standardsByService.size !== serviceIds.size) return false;

  const uniqueSchedules = new Set<string>();
  for (const item of data.schedules) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      uniqueSchedules.has(item.id) ||
      !serviceIds.has(item.serviceId) ||
      typeof item.days !== 'string' ||
      typeof item.hours !== 'string'
    )
      return false;
    uniqueSchedules.add(item.id);
  }

  const statusMap = data.statuses as Record<string, unknown>;
  return (
    Object.keys(statusMap).length === serviceIds.size &&
    [...serviceIds].every((id) => statuses.has(statusMap[id] as ServiceStatus))
  );
}

export function migrateLegacyServiceCatalog(
  value: unknown,
): ManagedServiceCatalog | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (
    !Array.isArray(data.services) ||
    !Array.isArray(data.standards) ||
    !Array.isArray(data.schedules)
  )
    return null;
  const legacyStandards = data.standards;
  const migrated = {
    ...data,
    standards: data.services.map((service: { id: string }) => {
      const stages = legacyStandards
        .filter(
          (item: { serviceId?: string }) => item?.serviceId === service.id,
        )
        .sort(
          (a: { order: number }, b: { order: number }) => a.order - b.order,
        );
      if (!stages.length) return null;
      return {
        id: stages[0].id,
        serviceId: service.id,
        procedure: stagesToProcedure(stages),
      };
    }),
  };
  return isManagedServiceCatalog(migrated) ? migrated : null;
}

export function saveManagedService(
  current: ManagedServiceCatalog,
  service: ServiceRecord,
  standards: ServiceStandard[],
  schedules: ServiceSchedule[],
  actor: 'super-admin' | 'admin-opd',
): ManagedServiceCatalog {
  const existingStatus = current.statuses[service.id];
  const next = saveCatalogService(current, service, standards, schedules);
  return {
    ...next,
    statuses: {
      ...current.statuses,
      [service.id]:
        actor === 'admin-opd' ? 'pending' : (existingStatus ?? 'approved'),
    },
  };
}

export function removeManagedServices(
  current: ManagedServiceCatalog,
  ids: ReadonlySet<string>,
): ManagedServiceCatalog {
  const next = removeCatalogServices(current, ids);
  const remainingStatuses = Object.fromEntries(
    Object.entries(current.statuses).filter(([id]) => !ids.has(id)),
  );
  return { ...next, statuses: remainingStatuses };
}

export function decideManagedService(
  current: ManagedServiceCatalog,
  id: string,
  result: 'approved' | 'rejected',
): ManagedServiceCatalog {
  if (!current.services.some((service) => service.id === id))
    throw new Error('Layanan tidak ditemukan.');
  if (current.statuses[id] !== 'pending')
    throw new Error('Layanan sudah diproses.');
  return {
    ...current,
    statuses: { ...current.statuses, [id]: result },
  };
}

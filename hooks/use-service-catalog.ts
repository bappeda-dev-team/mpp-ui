'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  decideManagedService,
  initialManagedServiceCatalog,
  isManagedServiceCatalog,
  migrateLegacyServiceCatalog,
  removeManagedServices,
  saveManagedService,
  type ManagedServiceCatalog,
} from '@/lib/managed-service-catalog';
import type {
  ServiceRecord,
  ServiceSchedule,
  ServiceStandard,
} from '@/lib/service-catalog';

const storageKey = 'mpp-demo:service-catalog:v2';
const legacyStorageKey = 'mpp-demo:service-catalog:v1';
const changeEvent = 'mpp-service-catalog-change';

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (
      event.key === storageKey ||
      event.key === legacyStorageKey ||
      event.key === null
    )
      onChange();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

function getSnapshot() {
  try {
    return (
      window.localStorage.getItem(storageKey) ??
      window.localStorage.getItem(legacyStorageKey)
    );
  } catch {
    return null;
  }
}

function readCatalog(snapshot: string | null): ManagedServiceCatalog {
  if (snapshot === null) return initialManagedServiceCatalog;
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return isManagedServiceCatalog(parsed)
      ? parsed
      : (migrateLegacyServiceCatalog(parsed) ?? initialManagedServiceCatalog);
  } catch {
    return initialManagedServiceCatalog;
  }
}

export function useServiceCatalog() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const catalog = useMemo(() => readCatalog(snapshot), [snapshot]);

  function updateCatalog(
    transform: (current: ManagedServiceCatalog) => ManagedServiceCatalog,
  ) {
    const next = transform(readCatalog(getSnapshot()));
    if (!isManagedServiceCatalog(next))
      throw new Error('Data layanan tidak valid.');
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event(changeEvent));
  }

  function saveService(
    service: ServiceRecord,
    standards: ServiceStandard[],
    schedules: ServiceSchedule[],
    actor: 'super-admin' | 'admin-opd',
  ) {
    updateCatalog((current) =>
      saveManagedService(current, service, standards, schedules, actor),
    );
  }

  function removeServices(ids: ReadonlySet<string>) {
    updateCatalog((current) => removeManagedServices(current, ids));
  }

  function decideService(id: string, result: 'approved' | 'rejected') {
    updateCatalog((current) => decideManagedService(current, id, result));
  }

  return { catalog, saveService, removeServices, decideService };
}

'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  initialServiceTypes,
  mergeServiceTypeDefaults,
  validateServiceTypes,
  type ServiceType,
} from '@/lib/service-types';

const storageKey = 'mpp-demo:service-types:v1';
const changeEvent = 'mpp-service-types-change';

type StoredServiceTypes = {
  items: ServiceType[];
  deletedDefaultIds: string[];
};

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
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
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function getServerSnapshot() {
  return null;
}

function readServiceTypes(snapshot: string | null): StoredServiceTypes {
  if (snapshot === null)
    return { items: initialServiceTypes, deletedDefaultIds: [] };
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (validateServiceTypes(parsed))
      return { items: mergeServiceTypeDefaults(parsed), deletedDefaultIds: [] };
    if (
      parsed &&
      typeof parsed === 'object' &&
      'items' in parsed &&
      'deletedDefaultIds' in parsed &&
      validateServiceTypes(parsed.items) &&
      Array.isArray(parsed.deletedDefaultIds) &&
      parsed.deletedDefaultIds.every((id: unknown) => typeof id === 'string')
    ) {
      return {
        items: mergeServiceTypeDefaults(parsed.items, parsed.deletedDefaultIds),
        deletedDefaultIds: parsed.deletedDefaultIds,
      };
    }
  } catch {
    // Recover from an invalid browser snapshot using the demo defaults.
  }
  return { items: initialServiceTypes, deletedDefaultIds: [] };
}

export function useServiceTypes() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const serviceTypes = useMemo(
    () => readServiceTypes(snapshot).items,
    [snapshot],
  );

  function saveServiceType(record: ServiceType) {
    // Read the latest catalog before writing so another open page's additions survive.
    const stored = readServiceTypes(getSnapshot());
    const current = stored.items;
    const next = current.some((item) => item.id === record.id)
      ? current.map((item) => (item.id === record.id ? record : item))
      : [...current, record];
    if (!validateServiceTypes(next))
      throw new Error('Kode atau nama jenis layanan sudah digunakan.');
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ ...stored, items: next }),
    );
    window.dispatchEvent(new Event(changeEvent));
  }

  function deleteServiceType(id: string) {
    const stored = readServiceTypes(getSnapshot());
    if (!stored.items.some((item) => item.id === id))
      throw new Error('Jenis layanan tidak ditemukan.');
    const deletedDefaultIds = initialServiceTypes.some((item) => item.id === id)
      ? [...new Set([...stored.deletedDefaultIds, id])]
      : stored.deletedDefaultIds;
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        items: stored.items.filter((item) => item.id !== id),
        deletedDefaultIds,
      }),
    );
    window.dispatchEvent(new Event(changeEvent));
  }

  return { serviceTypes, saveServiceType, deleteServiceType };
}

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

export function useServiceTypes() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const serviceTypes = useMemo(() => {
    if (snapshot === null) return initialServiceTypes;
    try {
      const parsed: unknown = JSON.parse(snapshot);
      return validateServiceTypes(parsed)
        ? mergeServiceTypeDefaults(parsed)
        : initialServiceTypes;
    } catch {
      return initialServiceTypes;
    }
  }, [snapshot]);

  function saveServiceType(record: ServiceType) {
    // Read the latest catalog before writing so another open page's additions survive.
    let current = serviceTypes;
    const latest = getSnapshot();
    if (latest !== null) {
      try {
        const parsed: unknown = JSON.parse(latest);
        if (validateServiceTypes(parsed))
          current = mergeServiceTypeDefaults(parsed);
      } catch {
        // Recover using the current valid catalog.
      }
    }
    const next = current.some((item) => item.id === record.id)
      ? current.map((item) => (item.id === record.id ? record : item))
      : [...current, record];
    if (!validateServiceTypes(next))
      throw new Error('Kode atau nama jenis layanan sudah digunakan.');
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event(changeEvent));
  }

  return { serviceTypes, saveServiceType };
}

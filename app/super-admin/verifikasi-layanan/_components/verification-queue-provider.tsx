'use client';

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { useServiceCatalog } from '@/hooks/use-service-catalog';
import type { ServiceRecord } from '@/lib/service-catalog';
import type { ManagedServiceCatalog } from '@/lib/managed-service-catalog';

type VerificationQueueContextValue = {
  catalog: ManagedServiceCatalog;
  pendingServices: ServiceRecord[];
  decideService: (serviceId: string, result: 'approved' | 'rejected') => void;
  page: number;
  setPage: Dispatch<SetStateAction<number>>;
  pageSize: number;
  setPageSize: Dispatch<SetStateAction<number>>;
};

const VerificationQueueContext =
  createContext<VerificationQueueContextValue | null>(null);

export function VerificationQueueProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { catalog, decideService: updateDecision } = useServiceCatalog();
  const pendingServices = catalog.services.filter(
    (service) => catalog.statuses[service.id] === 'pending',
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  function decideService(serviceId: string, result: 'approved' | 'rejected') {
    updateDecision(serviceId, result);
    const nextPageCount = Math.max(
      1,
      Math.ceil((pendingServices.length - 1) / pageSize),
    );
    setPage((current) => Math.min(current, nextPageCount));
  }

  return (
    <VerificationQueueContext.Provider
      value={{
        catalog,
        pendingServices,
        decideService,
        page,
        setPage,
        pageSize,
        setPageSize,
      }}
    >
      {children}
    </VerificationQueueContext.Provider>
  );
}

export function useVerificationQueue() {
  const context = useContext(VerificationQueueContext);
  if (!context) {
    throw new Error('Verifikasi layanan harus berada di dalam provider.');
  }
  return context;
}

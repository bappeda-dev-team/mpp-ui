'use client';

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { initialServices, type ServiceRecord } from '@/lib/service-catalog';

type VerificationQueueContextValue = {
  pendingServices: ServiceRecord[];
  decideService: (serviceId: string) => void;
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
  const [pendingServices, setPendingServices] = useState(initialServices);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  function decideService(serviceId: string) {
    setPendingServices((current) =>
      current.filter((service) => service.id !== serviceId),
    );
    const nextPageCount = Math.max(
      1,
      Math.ceil((pendingServices.length - 1) / pageSize),
    );
    setPage((current) => Math.min(current, nextPageCount));
  }

  return (
    <VerificationQueueContext.Provider
      value={{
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

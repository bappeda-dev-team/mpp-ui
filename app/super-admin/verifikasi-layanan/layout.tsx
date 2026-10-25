import type { ReactNode } from 'react';
import { VerificationQueueProvider } from './_components/verification-queue-provider';

export default function VerificationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <VerificationQueueProvider>{children}</VerificationQueueProvider>;
}

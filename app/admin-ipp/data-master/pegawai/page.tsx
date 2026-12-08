import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import {
  accessNoticePath,
  workspaceAccessStatus,
} from '@/lib/workspace-access';
import { getIpps } from '@/services/ipp.service';
import { readAdminIppPegawaiIdentities } from '@/services/pegawai-identitas.service';
import { getOperators, PegawaiApiError } from '@/services/pegawai.service';
import PegawaiView from './pegawai-view';

export default async function MasterPegawaiPage() {
  const token = await getServerToken();
  const pagePath = '/admin-ipp/data-master/pegawai';
  const status = workspaceAccessStatus(token, 'admin_ipp');
  if (status) redirect(accessNoticePath(status, pagePath));

  const [pegawai, ipps, kodeIpp] = await Promise.all([
    getOperators().catch((error: unknown) => {
      if (
        error instanceof PegawaiApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        redirect(accessNoticePath(error.status, pagePath));
      }
      throw error;
    }),
    getIpps(),
    token?.kodeIpp ||
      getProfile(token?.accessToken, token?.tokenType).then(
        (profile) => profile?.kodeIpp,
      ),
  ]);
  const namaIpp = ipps.find((ipp) => ipp.kodeIpp === kodeIpp)?.ipp;
  const readablePegawai = await readAdminIppPegawaiIdentities(
    pegawai,
    kodeIpp,
    token,
  );

  return (
    <PegawaiView
      pegawai={readablePegawai}
      namaIpp={namaIpp ?? kodeIpp ?? 'IPP Anda'}
    />
  );
}

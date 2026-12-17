import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
import { getProfile } from '@/lib/profile';
import { getServerToken } from '@/lib/server-token';
import {
  getJenisLayananByKodeIpp,
  getLayananByJenisId,
} from '@/services/jenis-layanan.service';
import LayananForm from '../../../_components/jenis-layanan/jenis-layanan-form';

export default async function UbahLayananPage({
  params,
}: {
  params: Promise<{ JenisLayanan: string; layananId: string }>;
}) {
  const { JenisLayanan: jenisId, layananId } = await params;
  const token = await getServerToken();
  const accessToken = token?.accessToken;
  const tokenType =
    typeof token?.tokenType === 'string' ? token.tokenType : undefined;
  if (!accessToken) notFound();

  const profile = await getProfile(accessToken, tokenType);
  if (!profile?.kodeIpp) notFound();

  const jenisLayanan = await getJenisLayananByKodeIpp(
    profile.kodeIpp,
    accessToken,
    tokenType,
  );
  const jenis = jenisLayanan.find(({ id }) => id === jenisId);
  if (!jenis) notFound();

  const detailHref = `/admin-ipp/data-master/jenis-layanan/${encodeURIComponent(jenisId)}`;
  if ((jenis.statusVerifikasi ?? jenis.status)?.toLowerCase() === 'pending') {
    redirect(detailHref);
  }

  const layanan = await getLayananByJenisId(jenisId, accessToken, tokenType);
  const item = layanan.find(({ id }) => id === layananId);
  if (!item) notFound();

  return (
    <div className="space-y-6">
      <Link
        href={detailHref}
        className="interactive inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke detail jenis
        layanan
      </Link>

      <header className="flex items-center gap-4 rounded-2xl border border-primary/20 bg-[#edf4f1] px-5 py-6 sm:px-7">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-primary ring-1 ring-primary/15">
          <Pencil size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Ubah Layanan
          </h1>
          <p className="mt-1 wrap-anywhere text-sm text-muted-foreground">
            {item.layanan}
          </p>
        </div>
      </header>

      <LayananForm
        key={item.id}
        jenisId={jenisId}
        item={item}
        returnHref={detailHref}
      />
    </div>
  );
}

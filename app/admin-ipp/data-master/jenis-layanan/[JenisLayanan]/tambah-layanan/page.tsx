import Link from 'next/link';
import { ArrowLeft, ClipboardPlus } from 'lucide-react';
import LayananForm from '../../_components/jenis-layanan/jenis-layanan-form';

export default async function TambahLayananPage({
  params,
}: {
  params: Promise<{ JenisLayanan: string }>;
}) {
  const { JenisLayanan: jenisId } = await params;
  const detailHref = `/admin-ipp/data-master/jenis-layanan/${encodeURIComponent(jenisId)}`;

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
          <ClipboardPlus size={22} aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Tambah Layanan
        </h1>
      </header>

      <LayananForm jenisId={jenisId} returnHref={detailHref} />
    </div>
  );
}

import DOMPurify from 'isomorphic-dompurify';
import 'ckeditor5/ckeditor5.css';
import type {
  PersyaratanLayanan,
  StandarPelayanan,
} from '@/services/jenis-layanan.service';
import { isRichTataCara } from '@/lib/rich-text';

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p',
    'br',
    'strong',
    'em',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
    'figure',
    'figcaption',
    'colgroup',
    'col',
  ],
  ALLOWED_ATTR: ['class', 'style', 'colspan', 'rowspan', 'scope'],
};

export function RichContent({ value }: { value: string | string[] }) {
  const html = Array.isArray(value)
    ? isRichTataCara(value)
      ? value[0]
      : ''
    : value;

  if (html.trim() && /<[a-z][\s\S]*>/i.test(html)) {
    return (
      <div
        className="ck-content max-w-full overflow-x-auto wrap-anywhere [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(html, SANITIZE_CONFIG),
        }}
      />
    );
  }

  const lines = Array.isArray(value) ? value : value.split('\n');
  return (
    <div className="space-y-1">
      {lines
        .filter((line) => line.trim())
        .map((line, index) => (
          <p key={`${line}-${index}`}>{line}</p>
        ))}
    </div>
  );
}

export default function StandardPelayananTable({
  persyaratan,
  standar,
  showProdukLayanan = true,
}: {
  persyaratan: PersyaratanLayanan;
  standar: StandarPelayanan;
  showProdukLayanan?: boolean;
}) {
  const rows = [
    {
      label: 'Persyaratan',
      content:
        persyaratan.perpanjanganIzin.length > 0 ? (
          <div className="space-y-3">
            {persyaratan.permohonanBaru.length > 0 && (
              <div>
                <p className="mb-1 font-medium">Permohonan baru</p>
                <RichContent value={persyaratan.permohonanBaru} />
              </div>
            )}
            <div>
              <p className="mb-1 font-medium">Perpanjangan izin</p>
              <RichContent value={persyaratan.perpanjanganIzin} />
            </div>
          </div>
        ) : persyaratan.permohonanBaru.length > 0 ? (
          <RichContent value={persyaratan.permohonanBaru} />
        ) : (
          '–'
        ),
    },
    {
      label: 'Tata cara',
      content: standar.tataCara.length ? (
        <RichContent value={standar.tataCara} />
      ) : (
        <span className="text-muted-foreground">-</span>
      ),
    },
    {
      label: 'Waktu penyelesaian',
      content: standar.waktuPenyelesaian || '-',
    },
    { label: 'Biaya', content: standar.biaya || '-' },
    ...(showProdukLayanan
      ? [{ label: 'Produk layanan', content: standar.produkLayanan || '–' }]
      : []),
    {
      label: 'Pengelolaan pengaduan',
      content: standar.pengelolaanPengaduan ? (
        <RichContent value={standar.pengelolaanPengaduan} />
      ) : (
        '-'
      ),
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white text-foreground">
      <table className="w-full table-fixed text-left text-sm leading-6">
        <thead className="border-b border-border bg-muted/45 text-xs text-muted-foreground">
          <tr>
            <th
              scope="col"
              className="w-[38%] px-3 py-3 font-semibold sm:w-[30%] sm:px-4"
            >
              Komponen
            </th>
            <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
              Uraian
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.label}>
              <th
                scope="row"
                className="wrap-anywhere px-3 py-3 align-top font-semibold sm:px-4"
              >
                {row.label}
              </th>
              <td className="wrap-anywhere px-3 py-3 align-top text-foreground/85 sm:px-4">
                {row.content}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

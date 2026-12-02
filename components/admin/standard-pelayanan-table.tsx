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

function RichContent({ value }: { value: string | string[] }) {
  const html = Array.isArray(value)
    ? isRichTataCara(value)
      ? value[0]
      : ''
    : value;

  if (html.trim() && /<[a-z][\s\S]*>/i.test(html)) {
    return (
      <div
        className="ck-content space-y-1 [&_ol]:my-1 [&_ul]:my-1 [&_ol]:pl-6 [&_ul]:pl-6"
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
}: {
  persyaratan: PersyaratanLayanan;
  standar: StandarPelayanan;
}) {
  const rows = [
    {
      label: 'Persyaratan',
      content: (
        <div className="space-y-3">
          <div>
            <p className="font-medium">Permohonan Baru :</p>
            <RichContent value={persyaratan.permohonanBaru} />
          </div>
          <div>
            <p className="font-medium">Perpanjangan Izin :</p>
            <RichContent value={persyaratan.perpanjanganIzin} />
          </div>
        </div>
      ),
    },
    {
      label: 'Tatacara',
      content: standar.tataCara.length ? (
        <RichContent value={standar.tataCara} />
      ) : (
        <span className="text-muted-foreground">-</span>
      ),
    },
    {
      label: 'Waktu Penyelesaian',
      content: standar.waktuPenyelesaian || '-',
    },
    { label: 'Biaya', content: standar.biaya || '-' },
    { label: 'Produk layanan', content: standar.produkLayanan || '-' },
    {
      label: 'Pengelolaan Pengaduan',
      content: standar.pengelolaanPengaduan ? (
        <RichContent value={standar.pengelolaanPengaduan} />
      ) : (
        '-'
      ),
    },
  ];

  return (
    <div className="overflow-x-auto rounded-sm border border-[#202624] bg-white text-foreground">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm leading-6">
        <thead className="bg-[#c9dced] text-center text-[13px] font-bold uppercase text-[#101817]">
          <tr>
            <th scope="col" className="w-12 border border-[#202624] px-2 py-2">
              No
            </th>
            <th scope="col" className="w-44 border border-[#202624] px-3 py-2">
              Komponen
            </th>
            <th scope="col" className="border border-[#202624] px-3 py-2">
              Uraian
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.label}>
              <td className="border border-[#202624] px-2 py-2 align-top text-center">
                {index + 1}
              </td>
              <td className="border border-[#202624] px-3 py-2 align-top font-medium">
                {row.label}
              </td>
              <td className="border border-[#202624] px-3 py-2 align-top">
                {row.content}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

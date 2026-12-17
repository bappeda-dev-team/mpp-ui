import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';
import type { AntrianResult } from './types';
import styles from './tiket-kunjungan-cetak.module.css';

export default function TiketKunjunganCetak({
  results,
  tanggalKehadiran,
  qrCodeDataUrl,
}: {
  results: AntrianResult[];
  tanggalKehadiran: string;
  qrCodeDataUrl: string;
}) {
  const first = results[0];
  if (!first) return null;

  const multipleCodes = results.some(
    ({ kodeAntrian }) => kodeAntrian !== first.kodeAntrian,
  );

  return (
    <article
      className={styles.ticket}
      aria-label="Tiket kunjungan untuk dicetak"
    >
      <header className={styles.header}>
        <Image
          src="/logo_ponorogo.png"
          alt=""
          width={40}
          height={40}
          unoptimized
        />
        <div>
          <p>Mal Pelayanan Publik Kabupaten Ponorogo</p>
          <h1>Tiket Kunjungan</h1>
        </div>
      </header>

      <section className={styles.checkIn} aria-label="Informasi check-in">
        <div>
          {!multipleCodes && (
            <>
              <p className={styles.label}>Kode booking</p>
              <p className={styles.code}>{first.kodeAntrian}</p>
            </>
          )}

          <dl className={styles.visit}>
            <div>
              <dt>Nama pemohon</dt>
              <dd>{first.formData.nama}</dd>
            </div>
            <div>
              <dt>Tanggal kunjungan</dt>
              <dd>{tanggalKehadiran}</dd>
            </div>
          </dl>
        </div>
        {qrCodeDataUrl && (
          <figure className={styles.qr}>
            <QRCodeSVG
              value={qrCodeDataUrl}
              size={132}
              level="M"
              marginSize={4}
              title="Kode QR check-in"
            />
            <figcaption>Pindai saat check-in</figcaption>
          </figure>
        )}
      </section>

      <section aria-labelledby="tiket-cetak-layanan">
        <h2 id="tiket-cetak-layanan" className={styles.sectionTitle}>
          Layanan terdaftar
        </h2>
        <table className={styles.services}>
          <thead>
            <tr>
              <th scope="col">Layanan</th>
              <th scope="col">Gerai</th>
              {multipleCodes && <th scope="col">Kode booking</th>}
            </tr>
          </thead>
          <tbody>
            {results.map(({ layanan, opd, jenisLayanan, kodeAntrian }) => (
              <tr key={layanan.id}>
                <th scope="row">
                  {layanan.layanan}
                  <span>
                    {[opd.ipp, jenisLayanan.jenisLayanan]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </th>
                <td>{layanan.kodeGerai || '–'}</td>
                {multipleCodes && <td>{kodeAntrian}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className={styles.note}>
        Tunjukkan tiket ini kepada petugas saat tiba di lokasi. Gunakan kode
        booking jika kode QR tidak dapat dipindai.
      </footer>
    </article>
  );
}

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Izinkan dev server diakses lewat IP jaringan (mis. demo di tablet/kiosk).
  // Tanpa ini, HMR websocket dari IP LAN diblokir sebagai cross-origin request
  // sehingga halaman reload terus-menerus dan tombol tidak bisa diklik.
  allowedDevOrigins: ['192.168.1.68', '192.168.1.*'],
  async redirects() {
    return [
      {
        source: '/admin/verifikasi-akun',
        destination: '/super-admin/verifikasi-admin-ipp',
        permanent: true,
      },
      {
        source: '/admin-opd/verifikasi-akun',
        destination: '/super-admin/verifikasi-admin-ipp',
        permanent: true,
      },
      {
        source: '/admin/kelola-layanan',
        destination: '/admin-ipp/kelola-layanan',
        permanent: true,
      },
      {
        source: '/admin/registrasi-loket',
        destination: '/admin-ipp/registrasi-loket',
        permanent: true,
      },
      {
        source: '/admin/alokasi-shift',
        destination: '/admin-ipp/alokasi-shift',
        permanent: true,
      },
      {
        source: '/admin/rating-masukan',
        destination: '/admin-ipp/rating-masukan',
        permanent: true,
      },
      {
        source: '/admin-opd/:path*',
        destination: '/admin-ipp/:path*',
        permanent: true,
      },
      {
        source: '/admin/:path*',
        destination: '/super-admin/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

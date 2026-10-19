import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/admin/verifikasi-akun',
        destination: '/super-admin/verifikasi-admin-opd',
        permanent: true,
      },
      {
        source: '/admin-opd/verifikasi-akun',
        destination: '/super-admin/verifikasi-admin-opd',
        permanent: true,
      },
      {
        source: '/admin/kelola-layanan',
        destination: '/admin-opd/kelola-layanan',
        permanent: true,
      },
      {
        source: '/admin/registrasi-loket',
        destination: '/admin-opd/registrasi-loket',
        permanent: true,
      },
      {
        source: '/admin/alokasi-shift',
        destination: '/admin-opd/alokasi-shift',
        permanent: true,
      },
      {
        source: '/admin/rating-masukan',
        destination: '/admin-opd/rating-masukan',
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

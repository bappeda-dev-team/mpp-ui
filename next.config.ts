import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    // Izinkan dev server diakses lewat IP jaringan (mis. demo di tablet/kiosk).
    // Tanpa ini, HMR websocket dari IP LAN diblokir sebagai cross-origin request
    // sehingga halaman reload terus-menerus dan tombol tidak bisa diklik.
    allowedDevOrigins: ['192.168.1.68', '192.168.1.*'],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'logo.kertaskerja.cc',
                pathname: '**'
            }
        ]
    },
    output: "standalone",
};

export default nextConfig;

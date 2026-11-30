import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Élan became Erg: the old address still leads to the case
  async redirects() {
    return [{ source: '/elan', destination: '/erg', permanent: false }];
  },
};

export default nextConfig;

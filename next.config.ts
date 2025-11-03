import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: ['localhost', 'vercel.com', 'blob.vercel-storage.com'],
  },
};

export default nextConfig;
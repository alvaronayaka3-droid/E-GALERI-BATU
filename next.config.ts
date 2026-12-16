import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Semua gambar sudah dikompres (WebP) & foto unggahan dikompres di browser,
  // jadi optimasi gambar Vercel dimatikan agar tetap 100% gratis tanpa kuota.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;

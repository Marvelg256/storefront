import type { NextConfig } from "next";

const supabasePattern = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? (() => {
      try {
        const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
        return { protocol: url.protocol.replace(':', '') as 'http' | 'https', hostname: url.hostname };
      } catch {
        return null;
      }
    })()
  : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      ...(supabasePattern ? [supabasePattern] : []),
    ],
  },
};

export default nextConfig;

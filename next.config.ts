import type { NextConfig } from "next";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

let extraConnectOrigin = "";
if (configuredApiUrl && configuredApiUrl.startsWith("http")) {
  try {
    extraConnectOrigin = new URL(configuredApiUrl).origin;
  } catch {
    extraConnectOrigin = "";
  }
}
if (!extraConnectOrigin) {
  extraConnectOrigin = "http://localhost:4000";
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "api.qrserver.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
  },
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.100.107", "localhost", "127.0.0.1", "192.168.10.16"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(), geolocation=(self)",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://*.googleapis.com https://maps.gstatic.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: blob: https://res.cloudinary.com https://api.qrserver.com https://*.tile.openstreetmap.org https://unpkg.com https://maps.googleapis.com https://maps.gstatic.com https://*.googleapis.com https://*.gstatic.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "media-src 'self' https://res.cloudinary.com",
              `connect-src 'self' ${extraConnectOrigin} https://maps.googleapis.com https://*.googleapis.com https://photon.komoot.io https://nominatim.openstreetmap.org https://api.cloudinary.com`,
              "worker-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;

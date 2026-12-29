import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

function convexSources(): string {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return "";
  const { protocol, host } = new URL(url);
  return `${protocol}//${host} ${protocol === "https:" ? "wss" : "ws"}://${host}`;
}

// 'unsafe-inline' for scripts is deliberate. A nonce would force every public page to be
// rendered on each request, and those pages must be cached. See docs/15-quality.md, Headers.
// The Stream and R2 hosts are added in Phase 2, with the media layer.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${convexSources()}${isDev ? " ws:" : ""}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(isDev
            ? []
            : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
        ],
      },
    ];
  },
};

export default nextConfig;

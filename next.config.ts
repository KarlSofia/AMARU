import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Política de contenido: solo nuestro dominio, Cloudinary (fotos y widget de
// subida del panel) y la barra de Vercel en los deploys de prueba.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.cloudinary.com https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.cloudinary.com https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live",
  `connect-src 'self'${isDev ? " ws:" : ""} https://*.cloudinary.com https://vercel.live wss://ws-us3.pusher.com`,
  "frame-src https://*.cloudinary.com https://vercel.live",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  images: {
    // Las fotos originales miden ~1440 px: no tiene caso pedir 3840.
    deviceSizes: [640, 750, 828, 1080, 1440, 1920],
  },
  partialPrefetching: true,
  experimental: {
    // En Windows, la caché en disco de Turbopack a veces conservaba un CSS de
    // Tailwind viejo (clases nuevas sin estilos). Arranca un poco más lento,
    // pero siempre genera el CSS actual.
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

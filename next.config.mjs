/** @type {import('next').NextConfig} */
const nextConfig = {
  // Provisional: en producción todo el dominio muestra public/coming-soon.html
  // hasta el lanzamiento. Las vistas previas y el entorno local sí sirven src/.
  // Para lanzar, quita este bloque y pon INDEXABLE en true (src/config/site.ts).
  async rewrites() {
    if (process.env.VERCEL_ENV !== 'production') return [];
    return { beforeFiles: [{ source: '/:path*', destination: '/coming-soon.html' }] };
  },
  // Páginas del sitio anterior. Temporales hasta que existan /groups y /partners.
  async redirects() {
    return [
      ...['/celebrations', '/events', '/experiences'].map((source) => ({ source, destination: '/packages', permanent: false })),
      { source: '/about', destination: '/how-it-works', permanent: false },
      { source: '/health', destination: '/contact', permanent: false },
    ];
  },
};
export default nextConfig;

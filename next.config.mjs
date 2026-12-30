/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ['image/avif', 'image/webp'] },
  // Provisional: todo el dominio muestra public/coming-soon.html hasta que esté
  // el sitio nuevo. Para volver a servir las páginas de src/, quita este bloque.
  async rewrites() {
    return { beforeFiles: [{ source: '/:path*', destination: '/coming-soon.html' }] };
  },
};
export default nextConfig;

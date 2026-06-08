/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Fotos de limpieza viven en Supabase Storage (bucket público).
    // Para la demo usamos imágenes de placeholder realistas de Unsplash.
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },
};

module.exports = nextConfig;

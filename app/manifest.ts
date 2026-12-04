import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gutenberg Archive',
    short_name: 'Gutenberg',
    description: 'Leia e marque seus livros do Project Gutenberg.',
    start_url: '/ler',
    display: 'standalone',
    background_color: '#f7f8f5',
    theme_color: '#172e2c',
    icons: [{ src: '/pwa-192.png', sizes: '192x192', type: 'image/png' }, { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' }],
  }
}

import type { MetadataRoute } from 'next';
import { getParishBrandIdentity } from '@/lib/brand';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const brand = await getParishBrandIdentity();
  const customIcon = brand.logos?.favicon_url || brand.logos?.main_url;
  const themeColor = brand.colors?.primary || '#8B1E22';

  const icons: MetadataRoute.Manifest['icons'] = customIcon
    ? [
        {
          src: customIcon,
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: customIcon,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
      ]
    : [
        {
          src: '/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
      ];

  return {
    id: '/',
    name: 'Catedral do Sagrado Coração de Jesus',
    short_name: 'Catedral',
    description: 'Portal oficial da Catedral do Sagrado Coração de Jesus • Diocese de Colatina',
    start_url: '/',
    scope: '/',
    lang: 'pt-BR',
    display: 'standalone',
    background_color: '#120D0C',
    theme_color: themeColor,
    orientation: 'portrait',
    icons,
  };
}

import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/utils/supabase/server';
import { fallbackCommunities } from '@/lib/communities';
import { OFFICIAL_NEWS_DATA } from '@/lib/news';
import { FALLBACK_SPECIAL_EVENTS } from '@/lib/events';
import { FALLBACK_MOVEMENTS } from '@/lib/movements';
import { OFFICIAL_CHRISTMAS_MESSAGES } from '@/lib/pastoral-messages';

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://catedraldecolatina.org.br').replace(/\/$/, '');

const STATIC_ROUTES: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0 },
  { path: '/horarios', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/agenda-liturgica', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/comunidades', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/programacao', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/ano-jubilar', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/noticias', changeFrequency: 'daily', priority: 0.85 },
  { path: '/avisos', changeFrequency: 'daily', priority: 0.8 },
  { path: '/folhetos', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/mensagens', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/movimentos', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/historia', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/dizimo', changeFrequency: 'monthly', priority: 0.75 },
  { path: '/secretaria', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/secretaria/agendamentos', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/secretaria/intencoes', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/secretaria/certidoes', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/secretaria/sacramentos', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/instalar', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/privacidade', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/termos', changeFrequency: 'yearly', priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const communitySlugs = new Set<string>(Object.keys(fallbackCommunities));
  const eventSlugs = new Set<string>(FALLBACK_SPECIAL_EVENTS.map((e) => e.slug));
  const movementSlugs = new Set<string>(FALLBACK_MOVEMENTS.map((m) => m.slug));
  const messageSlugs = new Set<string>(OFFICIAL_CHRISTMAS_MESSAGES.map((m) => m.slug));

  try {
    const supabase = createPublicClient();
    const [communitiesRes, eventsRes, movementsRes, messagesRes] = await Promise.all([
      supabase.from('communities').select('slug').eq('is_active', true),
      supabase.from('parish_special_events').select('slug'),
      supabase.from('parish_movements').select('slug').eq('is_active', true),
      supabase.from('pastoral_messages').select('slug').eq('is_active', true),
    ]);

    for (const row of communitiesRes.data || []) if (row.slug) communitySlugs.add(row.slug);
    for (const row of eventsRes.data || []) if (row.slug) eventSlugs.add(row.slug);
    for (const row of movementsRes.data || []) if (row.slug) movementSlugs.add(row.slug);
    for (const row of messagesRes.data || []) if (row.slug) messageSlugs.add(row.slug);
  } catch {
    // Mantém os slugs de fallback se o banco estiver inacessível durante o build
  }

  for (const slug of communitySlugs) {
    entries.push({ url: `${BASE_URL}/comunidades/${slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
  }
  for (const news of OFFICIAL_NEWS_DATA) {
    entries.push({ url: `${BASE_URL}/noticias/${news.slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 });
  }
  for (const slug of eventSlugs) {
    entries.push({ url: `${BASE_URL}/programacao/${slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 });
  }
  for (const slug of movementSlugs) {
    entries.push({ url: `${BASE_URL}/movimentos/${slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 });
  }
  for (const slug of messageSlugs) {
    entries.push({ url: `${BASE_URL}/mensagens/${slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 });
  }

  return entries;
}

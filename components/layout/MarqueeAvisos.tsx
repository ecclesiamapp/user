import React from 'react';
import { ResolvedEventTheme } from '@/lib/events';
import { getDailyLiturgicalColorName, getLiturgicalColorTheme } from '@/lib/liturgy';
import { createPublicClient } from '@/utils/supabase/server';
import { isAnnouncementCurrentlyValid } from '@/lib/announcements/validity';

interface MarqueeAvisosProps {
  items?: string[];
  themeOverride?: ResolvedEventTheme;
}

const defaultItems = [
  'Catedral do Sagrado Coração de Jesus • Diocese de Colatina',
  'Santa Missa de Hoje às 19h30 na Catedral Diocesana',
  'Atendimento de Confissões: Terças e Quintas das 16h às 18h',
  'Campanha Sou do Sagrado, Sou Dizimista • Participe da conservação do nosso templo',
  'Plantão da Secretaria Paroquial pelo WhatsApp oficial',
  'Palavra do Pároco: Nova reflexão com Pe. Irineu Claudino Sales disponível no portal',
];

async function getDynamicMarqueeItems(): Promise<string[]> {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from('announcements')
      .select('title, category, is_urgent, is_active, starts_at, expires_at, read_at_pulpit')
      .eq('is_active', true)
      .order('is_urgent', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(12);

    const activeNotices = (data || [])
      .filter((a) => (a.category === 'aviso' || a.read_at_pulpit) && isAnnouncementCurrentlyValid(a))
      .slice(0, 6)
      .map((a) => (a.is_urgent ? `AVISO URGENTE: ${a.title}` : a.title));

    return activeNotices.length > 0 ? activeNotices : defaultItems;
  } catch {
    return defaultItems;
  }
}

export async function MarqueeAvisos({ items, themeOverride }: MarqueeAvisosProps) {
  const [resolvedItems, dailyColorName] = await Promise.all([
    items && items.length > 0 ? Promise.resolve(items) : getDynamicMarqueeItems(),
    themeOverride ? Promise.resolve('Verde') : getDailyLiturgicalColorName(),
  ]);

  const liturgicalTheme = themeOverride ? null : getLiturgicalColorTheme(dailyColorName);

  const barStyle = themeOverride
    ? {
        backgroundColor: themeOverride.primary,
        color: themeOverride.textPrimary,
        borderColor: `${themeOverride.secondary}45`,
      }
    : undefined;

  const starColor = themeOverride
    ? themeOverride.secondary
    : (liturgicalTheme?.marqueeStarColor ?? '#FFCC36');

  return (
    <div
      suppressHydrationWarning
      className={`w-full overflow-hidden py-1.5 text-xs sm:text-sm font-semibold border-b select-none shadow-xs transition-colors duration-300 ${
        themeOverride ? '' : (liturgicalTheme?.marqueeClass ?? 'bg-[#8B1E22] text-[#FAF6F0] border-[#A62428]')
      }`}
      style={barStyle}
    >
      <div className="relative flex overflow-x-hidden">
        <div className="animate-marquee flex items-center">
          {resolvedItems.map((item, index) => (
            <span key={`m1-${index}`} className="inline-flex items-center mx-6 tracking-wide">
              <span>{item}</span>
              <span className="ml-6 font-bold text-base" style={{ color: starColor }}>
                ✦
              </span>
            </span>
          ))}
        </div>
        <div className="animate-marquee flex items-center" aria-hidden="true">
          {resolvedItems.map((item, index) => (
            <span key={`m2-${index}`} className="inline-flex items-center mx-6 tracking-wide">
              <span>{item}</span>
              <span className="ml-6 font-bold text-base" style={{ color: starColor }}>
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

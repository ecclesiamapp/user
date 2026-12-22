'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useSocialLinks } from '@/components/brand/BrandContext';

interface FooterSocialLinksProps {
  accentColor?: string;
  borderColor?: string;
}

export type SocialNetworkKey = 'instagram' | 'youtube' | 'facebook' | 'tiktok' | 'whatsapp';

export function SocialIcon({
  network,
  className = 'w-4 h-4 shrink-0',
}: {
  network: SocialNetworkKey;
  className?: string;
}) {
  if (network === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (network === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3v6Z" />
      </svg>
    );
  }
  if (network === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  if (network === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
      </svg>
    );
  }
  return <MessageCircle className={className} aria-hidden="true" />;
}

function safeHttpUrl(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

export function useActiveSocialLinks() {
  const social = useSocialLinks();
  const rawItems: { key: SocialNetworkKey; label: string; url: string }[] = [
    { key: 'instagram', label: 'Instagram', url: safeHttpUrl(social.instagram) || '' },
    { key: 'youtube', label: 'YouTube', url: safeHttpUrl(social.youtube) || '' },
    { key: 'facebook', label: 'Facebook', url: safeHttpUrl(social.facebook) || '' },
    { key: 'tiktok', label: 'TikTok', url: safeHttpUrl(social.tiktok) || '' },
    { key: 'whatsapp', label: 'WhatsApp', url: safeHttpUrl(social.whatsapp) || '' },
  ];
  return rawItems.filter((item) => Boolean(item.url));
}

export function ParishSocialButtons({
  compact = false,
  accentColor = '#FFCC36',
  borderColor = '#C8A463',
}: {
  compact?: boolean;
  accentColor?: string;
  borderColor?: string;
}) {
  const items = useActiveSocialLinks();
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <a
          key={item.key}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          title={item.label}
          style={{
            borderColor: borderColor.startsWith('#') ? `${borderColor}45` : borderColor,
            color: accentColor,
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border bg-[var(--dash-surface)]/5 hover:bg-[var(--dash-surface)]/15 text-xs font-semibold transition-all min-h-[44px] ${
            compact ? 'min-w-[44px] px-2.5' : 'px-3.5 py-2'
          }`}
        >
          <SocialIcon network={item.key} />
          {!compact && <span>{item.label}</span>}
        </a>
      ))}
    </div>
  );
}

export function FooterSocialLinks({
  accentColor = '#FFCC36',
  borderColor = '#C8A463',
}: FooterSocialLinksProps) {
  const items = useActiveSocialLinks();

  if (items.length === 0) return null;

  return (
    <div className="pt-2 space-y-2">
      <span
        className="block text-xs font-bold uppercase tracking-[0.12em]"
        style={{ color: accentColor }}
      >
        Redes Sociais Oficiais
      </span>
      <ParishSocialButtons accentColor={accentColor} borderColor={borderColor} />
    </div>
  );
}

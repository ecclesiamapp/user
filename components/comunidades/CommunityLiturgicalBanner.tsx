'use client';

import React from 'react';
import { LiturgicalColorTheme } from '@/lib/liturgy';
import { LiturgicalGradientStrip } from '@/components/liturgy/LiturgicalGradientStrip';

interface CommunityLiturgicalBannerProps {
  liturgicalTheme?: LiturgicalColorTheme;
  celebrationTitle?: string;
  celebrationDay?: string;
}

export function CommunityLiturgicalBanner({
  liturgicalTheme,
  celebrationTitle,
}: CommunityLiturgicalBannerProps) {
  return (
    <LiturgicalGradientStrip
      themeOverride={liturgicalTheme}
      labelOverride={celebrationTitle || undefined}
    />
  );
}

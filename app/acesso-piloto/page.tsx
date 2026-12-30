import React from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { resolveStagingGateByHost } from '@/lib/security/stagingGateService';
import {
  PilotGateClient,
  PublicStagingGateView,
} from '@/components/auth/PilotGateClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Acesso Restrito • Ecclesiam App',
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [
      {
        url: '/images/brand/ecclesiam-favicon.png',
        type: 'image/png',
        sizes: '64x64',
      },
    ],
    shortcut: '/images/brand/ecclesiam-favicon.png',
    apple: [
      {
        url: '/images/brand/ecclesiam-apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
};

const DEFAULT_GATE: PublicStagingGateView = {
  parishName: 'Catedral do Sagrado Coração de Jesus',
  primaryColor: '#6a1216',
  logoUrl: null,
  badgeText: 'Ambiente de Homologação',
  title: 'Catedral do Sagrado Coração de Jesus',
  subtitle:
    'Novo portal em fase final de implantação para a Solenidade do Natal 2026. Acesso restrito à equipe pastoral e comunicação.',
  buttonText: 'Acessar Portal Piloto',
  footerText: 'Diocese de Colatina • Acesso protegido',
};

export default async function AcessoPilotoPage() {
  const reqHeaders = await headers();
  const host =
    reqHeaders.get('x-forwarded-host') || reqHeaders.get('host') || '';

  const resolved = await resolveStagingGateByHost(host, {
    bypassCache: true,
  }).catch(() => null);

  const initialGate: PublicStagingGateView = resolved
    ? {
        parishName: resolved.parishName,
        primaryColor: resolved.primaryColor,
        logoUrl: resolved.logoUrl,
        badgeText: resolved.badgeText,
        title: resolved.title,
        subtitle: resolved.subtitle,
        buttonText: resolved.buttonText,
        footerText: resolved.footerText,
      }
    : DEFAULT_GATE;

  return <PilotGateClient initialGate={initialGate} />;
}

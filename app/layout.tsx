import type { Metadata, Viewport } from "next";
import { unstable_cache } from "next/cache";
import { Plus_Jakarta_Sans, Cormorant_Garamond, Cinzel, Suez_One } from "next/font/google";
import "./globals.css";
import { PwaInstallPrompt } from "@/components/pwa/PwaInstallPrompt";
import { PwaServiceWorkerRegister } from "@/components/pwa/PwaServiceWorkerRegister";
import { ExtensionErrorSuppressor } from "@/components/layout/ExtensionErrorSuppressor";
import { AdminGlobalFloatingReturnBar } from "@/components/layout/AdminGlobalFloatingReturnBar";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { BrandProvider } from "@/components/brand/BrandContext";
import { RouteProgressBar } from "@/components/layout/RouteProgressBar";
import { getParishBrandIdentity, hexToRgbString } from "@/lib/brand";
import { getDailyLiturgicalContext, getLiturgicalColorTheme } from "@/lib/liturgy";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const suezOne = Suez_One({
  variable: "--font-suez-one",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#8B1E22",
  width: "device-width",
  initialScale: 1,
};

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://catedraldecolatina.org.br").replace(/\/$/, "");

export async function generateMetadata(): Promise<Metadata> {
  const brandIdentity = await getCachedParishBrandIdentity();
  const faviconUrl =
    brandIdentity.logos?.favicon_url ||
    brandIdentity.logos?.main_url ||
    "/icon-192.png";

  return {
    metadataBase: new URL(SITE_URL),
    title: "Catedral do Sagrado Coração de Jesus • Diocese de Colatina",
    description: "Portal Oficial da Catedral do Sagrado Coração de Jesus - Horários de Missas, CEBs, Confissões e Dízimo PIX.",
    alternates: {
      canonical: "./",
    },
    icons: {
      icon: faviconUrl,
      shortcut: faviconUrl,
      apple: faviconUrl,
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "Catedral do Sagrado Coração de Jesus",
      title: "Catedral do Sagrado Coração de Jesus • Diocese de Colatina",
      description: "Portal Oficial da Catedral do Sagrado Coração de Jesus - Horários de Missas, CEBs, Confissões, Avisos e Secretaria On-line.",
      images: [
        {
          url: "/images/home/catedral-panoramica-elevada.webp",
          width: 1200,
          height: 630,
          alt: "Catedral do Sagrado Coração de Jesus - Diocese de Colatina",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Catedral do Sagrado Coração de Jesus • Diocese de Colatina",
      description: "Portal Oficial da Catedral do Sagrado Coração de Jesus - Horários de Missas, CEBs, Confissões e Secretaria On-line.",
      images: ["/images/home/catedral-panoramica-elevada.webp"],
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "Catedral",
    },
  };
}

function safeHexColor(value: string | undefined | null, fallback: string): string {
  const trimmed = (value || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : fallback;
}

const getCachedParishBrandIdentity = unstable_cache(
  async () => getParishBrandIdentity(),
  ["parish-brand-identity-v1"],
  { revalidate: 300, tags: ["parish-brand"] }
);

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [brandIdentity, dailyLiturgy] = await Promise.all([
    getCachedParishBrandIdentity(),
    getDailyLiturgicalContext(),
  ]);
  const dailyColorName = dailyLiturgy.colorName;
  const liturgicalSeason = dailyLiturgy.season;
  const liturgicalTheme = getLiturgicalColorTheme(dailyColorName);
  const rawColors = brandIdentity.colors;
  // [HARDENED] SEC-010: Sanitiza cores do banco antes da interpolação em <style>
  const colors = {
    primary: safeHexColor(rawColors.primary, '#8B1E22'),
    primary_hover: safeHexColor(rawColors.primary_hover, '#6E161A'),
    secondary: safeHexColor(rawColors.secondary, '#FFA82A'),
    contrast_dark: safeHexColor(rawColors.contrast_dark, '#3C0100'),
    action_pix: safeHexColor(rawColors.action_pix, '#FFA82A'),
    background: safeHexColor(rawColors.background, '#FFFFFF'),
    surface: safeHexColor(rawColors.surface, '#F6F0E4'),
    text_primary: safeHexColor(rawColors.text_primary, '#1A1D20'),
    text_secondary: safeHexColor(rawColors.text_secondary, '#5A626A'),
    twilight: safeHexColor(rawColors.twilight, '#03637A'),
  };
  const contrastDarkRgb = hexToRgbString(colors.contrast_dark, '60, 1, 0');

  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} ${cinzel.variable} ${suezOne.variable} font-sans h-full antialiased overflow-x-clip`}
    >
      <head>
        <style
          id="dynamic-brand-theming"
          dangerouslySetInnerHTML={{
            __html: `
              :root {
                --primary: ${colors.primary} !important;
                --primary-hover: ${colors.primary_hover} !important;
                --brand-gold-500: ${colors.secondary} !important;
                --brand-gold-400: ${colors.secondary} !important;
                --brand-twilight: ${colors.twilight} !important;
                --whatsapp: ${colors.action_pix} !important;
                --brand-contrast-dark: ${colors.contrast_dark};
                --brand-contrast-dark-rgb: ${contrastDarkRgb};
                --brand-contrast-dark-deep: color-mix(in srgb, ${colors.contrast_dark} 76%, #000000);
                --liturgical-hex: ${liturgicalTheme.hex};
                --liturgical-hex-soft: ${liturgicalTheme.hexSoft};
              }
              :root:not(.dark) {
                --dash-bg: ${colors.background} !important;
                --dash-surface: #FFFFFF !important;
                --surface-ivory: ${colors.surface} !important;
                --chrome-red: ${colors.primary} !important;
                --dash-text-primary: ${colors.text_primary} !important;
                --dash-text-secondary: ${colors.text_secondary} !important;
              }
            `.replace(/\s+/g, ' ').trim(),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans overflow-x-clip">
        <ThemeProvider>
          <BrandProvider
            logos={brandIdentity.logos}
            liturgy={{
              colorName: dailyColorName,
              season: liturgicalSeason,
              celebrationName: dailyLiturgy.celebrationName,
            }}
            socialLinks={brandIdentity.social_links}
          >
            <RouteProgressBar />
            <ExtensionErrorSuppressor />
            {children}
            <AdminGlobalFloatingReturnBar />
            <PwaInstallPrompt />
            <PwaServiceWorkerRegister />
          </BrandProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


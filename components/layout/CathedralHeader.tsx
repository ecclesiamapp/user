'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Menu,
  Heart,
  User,
  Users,
  Sparkles,
  BookOpen,
  ChevronDown,
  ShieldCheck,
  Calendar,
  Church,
  FileText,
  Bell,
} from 'lucide-react';
import { useAdminSession } from '@/lib/hooks/useAdminSession';
import { usePersistentFontScale } from '@/lib/hooks/usePersistentFontScale';
import { ResolvedEventTheme } from '@/lib/events';
import { isPhaseActive } from '@/lib/release-config';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { ParishEmblem, useLiturgicalContext } from '@/components/brand/BrandContext';
import { CathedralMobileDrawer } from './CathedralMobileDrawer';

interface CathedralHeaderProps {
  parishName?: string;
  dioceseName?: string;
  whatsappNumber?: string;
  onOpenLiveVideo?: () => void;
  themeOverride?: ResolvedEventTheme;
}

export function CathedralHeader({
  parishName = 'Catedral de Colatina',
  dioceseName = 'Diocese de Colatina',
  whatsappNumber = '552737221234',
  onOpenLiveVideo,
  themeOverride,
}: CathedralHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'liturgia' | 'secretaria' | 'cathedral' | null>(null);
  const [isLive, setIsLive] = useState(false);
  const { fontSizeLevel, handleFontSizeChange } = usePersistentFontScale();
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { hasAdminSession } = useAdminSession();
  const { season, theme: liturgicalTheme } = useLiturgicalContext();

  // Consulta status real de transmissão ao vivo no YouTube da Catedral
  useEffect(() => {
    let active = true;
    fetch('/api/youtube/latest-live')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isLive?: boolean } | null) => {
        if (active && data && typeof data.isLive === 'boolean') {
          setIsLive(data.isLive);
        }
      })
      .catch(() => {
        // Fallback silencioso: mantém selo oculto
      });
    return () => {
      active = false;
    };
  }, []);

  // Limpa timer ao desmontar
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleOpenMenu = (menu: 'liturgia' | 'secretaria' | 'cathedral') => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setActiveMenu(menu);
  };

  const handleCloseMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 140);
  };

  const handleToggleMenu = (menu: 'liturgia' | 'secretaria' | 'cathedral') => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setActiveMenu((prev) => (prev === menu ? null : menu));
  };

  const closeAllMenus = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setActiveMenu(null);
  };

  const t = themeOverride;
  const headerVars = {
    '--hdr-bg': t ? `rgba(${t.pageBgRgb}, 0.95)` : 'rgba(var(--brand-contrast-dark-rgb), 0.96)',
    '--hdr-border': t ? `${t.secondary}40` : 'rgba(200, 164, 99, 0.25)',
    '--hdr-emblem-bg': t
      ? `linear-gradient(135deg, ${t.primary}, ${t.surfaceBg}, ${t.pageBg})`
      : 'linear-gradient(135deg, #8B1E22, #5E1417, #2D1A16)',
    '--hdr-emblem-border': t ? `${t.secondary}70` : 'rgba(200, 164, 99, 0.40)',
    '--hdr-accent': t ? t.secondary : '#FFCC36',
    '--hdr-gold-muted': t ? `${t.secondary}CC` : '#C8A463',
    '--hdr-nav-text': t ? t.textSecondary : '#EAE3D9',
    '--hdr-dropdown-bg': t ? `rgba(${t.pageBgRgb}, 0.98)` : 'rgba(var(--brand-contrast-dark-rgb), 0.98)',
    '--hdr-item-hover': t ? `${t.primary}55` : 'rgba(139, 30, 34, 0.30)',
    '--hdr-live-bg': t ? `${t.primary}55` : 'rgba(139, 30, 34, 0.30)',
    '--hdr-live-border': t ? `${t.secondary}66` : 'rgba(211, 47, 47, 0.60)',
    '--hdr-live-dot': t ? t.secondary : '#D32F2F',
    '--hdr-admin-bg': t ? `${t.secondary}20` : 'rgba(245, 158, 11, 0.20)',
    '--hdr-admin-border': t ? `${t.secondary}65` : 'rgba(245, 158, 11, 0.50)',
    '--hdr-admin-text': t ? t.secondary : '#FCD34D',
    '--hdr-cta-bg': t
      ? `linear-gradient(90deg, ${t.secondary}, #FFE2B8, ${t.secondary})`
      : 'linear-gradient(90deg, #FFA82A, #FFCC36, #FFA82A)',
    '--hdr-cta-text': t ? t.ctaTextOnSecondary : '#2D1A16',
  } as React.CSSProperties;

  // Itens dos 3 Submenus Estruturados com Filtro do Lançamento Escalonado
  const LITURGIA_ITEMS = [
    { href: '/agenda-liturgica', icon: Calendar, title: 'Agenda Litúrgica & Missas', sub: 'Horários da Catedral, adorações e confissões' },
    ...(isPhaseActive(2)
      ? [{ href: '/comunidades', icon: Church, title: '12 Comunidades (CEBs)', sub: 'Localização GPS, padroeiros e celebrações' }]
      : []),
    { href: '/folhetos', icon: FileText, title: 'Folhetos das Santas Missas', sub: 'Download oficial («Sou do Sagrado Missa»)' },
  ];

  const SECRETARIA_ITEMS = [
    { href: '/secretaria', icon: Church, title: 'Sacramentos & Atendimento', sub: 'Batismos, matrimônios, certidões e agendamentos' },
    { href: '/avisos', icon: Bell, title: 'Avisos da Catedral', sub: 'Comunicados vigentes lidos após a Santa Missa' },
    { href: '/noticias', icon: FileText, title: 'Notícias da PASCOM', sub: 'Matérias, eventos e cobertura da Catedral' },
    ...(isPhaseActive(3)
      ? [{ href: '/movimentos', icon: Users, title: 'Movimentos (ECC, EAC, EJC)', sub: 'Famílias, adolescentes e jovens da paróquia' }]
      : []),
  ];

  const CATEDRAL_ITEMS = [
    { href: '/historia', icon: BookOpen, title: 'História & Fé Centenária', sub: 'Linha do tempo histórica da fundação até hoje' },
    { href: '/historia#parocos', icon: User, title: 'Pároco & Bispos Diocesanos', sub: 'Pe. Irineu Sales e sucessão apostólica' },
    { href: '/historia#patrimonio', icon: Sparkles, title: 'Patrimônio Sacro & Vitrais', sub: 'Vitrais Casa Conrado de 1957 e sinos históricos' },
    { href: '/dizimo', icon: Heart, title: 'Dízimo Sou do Sagrado', sub: 'Dimensões do dízimo e transparência pastoral' },
  ];

  return (
    <>
      <header
        style={{
          ...headerVars,
          backgroundColor: 'var(--hdr-bg)',
          borderColor: 'var(--hdr-border)',
        }}
        className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-all select-none"
      >
        {/* Fio Litúrgico Sutil no topo do cabeçalho */}
        {!themeOverride && (
          <div
            aria-hidden="true"
            className="h-[3px] w-full"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${liturgicalTheme.hex} 20%, ${liturgicalTheme.hexSoft} 50%, ${liturgicalTheme.hex} 80%, transparent 100%)`,
            }}
            title={`${season} • Cor Litúrgica: ${liturgicalTheme.shortName}`}
          />
        )}
        {/* CONTAINER COM A MÉTRICA EXATA DO SITE: max-w-[1240px] mx-auto px-3 sm:px-4 xl:px-6 */}
        <div className="max-w-[1240px] mx-auto px-3 sm:px-4 xl:px-6 h-20 flex items-center justify-between gap-2 xl:gap-4 relative">
          
          {/* 1. Identidade e Brasão da Catedral (Alinhado rigorosamente à margem esquerda dos 1240px) */}
          <Link
            href="/"
            onClick={closeAllMenus}
            className="flex items-center gap-2 sm:gap-2.5 xl:gap-3 group text-decoration-none shrink-0 z-20"
          >
            <ParishEmblem
              alt={parishName}
              variant="header"
              fallbackBoxStyle={{
                background: 'var(--hdr-emblem-bg)',
                borderColor: 'var(--hdr-emblem-border)',
                color: 'var(--hdr-accent)',
              }}
            />
            <div className="shrink-0 flex flex-col justify-center">
              <span className="block font-cinzel text-sm sm:text-base xl:text-lg font-bold tracking-[0.04em] xl:tracking-[0.06em] text-[#FAF6F0] uppercase leading-tight group-hover:text-[var(--hdr-accent)] transition-colors whitespace-nowrap">
                Catedral
              </span>
              <span className="block font-serif italic text-[11px] sm:text-xs xl:text-sm text-[#FFCC36] tracking-wide leading-tight mt-0.5 whitespace-nowrap">
                Sagrado Coração de Jesus
              </span>
            </div>
          </Link>

          {/* 2. Menu Central: FLUXO FLEXBOX CENTRALIZADO SEM NENHUMA COLISÃO FÍSICA (MÉTRICA 1240PX) */}
          <nav
            style={{ color: 'var(--hdr-nav-text)' }}
            className="hidden lg:flex items-center justify-center gap-1 xl:gap-2.5 flex-1 min-w-0 text-[11px] xl:text-xs font-bold tracking-tight xl:tracking-[0.02em] uppercase font-sans z-30"
          >
            {/* SUBMENU 1: Liturgia */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('liturgia')}
              onMouseLeave={handleCloseMenu}
            >
              <button
                type="button"
                onClick={() => handleToggleMenu('liturgia')}
                className={`whitespace-nowrap transition-all py-1 px-1.5 xl:py-2 xl:px-2.5 rounded-lg flex items-center gap-1 cursor-pointer uppercase text-[11px] xl:text-xs font-bold ${
                  activeMenu === 'liturgia'
                    ? 'text-[var(--hdr-accent)] bg-[var(--dash-surface)]/10'
                    : 'hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/5'
                }`}
                aria-expanded={activeMenu === 'liturgia'}
              >
                <span>Liturgia</span>
                {!themeOverride && (
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: liturgicalTheme.hexSoft,
                      boxShadow: `0 0 6px ${liturgicalTheme.hexSoft}`,
                    }}
                    title={`${season} • Cor Litúrgica: ${liturgicalTheme.shortName}`}
                  />
                )}
                <ChevronDown
                  style={{ color: activeMenu === 'liturgia' ? 'var(--hdr-accent)' : 'var(--hdr-gold-muted)' }}
                  className={`w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200 ${activeMenu === 'liturgia' ? 'rotate-180' : ''}`}
                />
              </button>

              {activeMenu === 'liturgia' && (
                <div
                  onMouseEnter={() => handleOpenMenu('liturgia')}
                  onMouseLeave={handleCloseMenu}
                  style={{
                    backgroundColor: 'var(--hdr-dropdown-bg)',
                    borderColor: 'var(--hdr-border)',
                  }}
                  className="absolute top-full left-0 mt-2 w-72 rounded-2xl backdrop-blur-xl border shadow-2xl shadow-black/80 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-['']"
                >
                  <div style={{ borderColor: 'var(--hdr-border)' }} className="px-3 py-2 border-b mb-1">
                    <span style={{ color: 'var(--hdr-gold-muted)' }} className="text-[10px] uppercase tracking-wider font-bold block">
                      Vida Comunitária & Oração
                    </span>
                    <span className="text-xs text-[#FAF6F0]/85 font-serif block">
                      Santas Missas & Sacramentos
                    </span>
                    {!themeOverride && (
                      <span className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#FAF6F0]/90">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: liturgicalTheme.hexSoft, boxShadow: `0 0 6px ${liturgicalTheme.hexSoft}` }}
                        />
                        <span>{season} • Cor {liturgicalTheme.shortName}</span>
                      </span>
                    )}
                  </div>

                  {LITURGIA_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--hdr-item-hover)] text-[#FAF6F0]/90 hover:text-[var(--hdr-accent)] transition-colors group"
                      >
                        <Icon style={{ color: 'var(--hdr-accent)' }} className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                          <span className="block text-xs font-bold normal-case">{item.title}</span>
                          <span className="block text-[10px] opacity-70 normal-case">{item.sub}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SUBMENU 2: Secretaria */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('secretaria')}
              onMouseLeave={handleCloseMenu}
            >
              <button
                type="button"
                onClick={() => handleToggleMenu('secretaria')}
                className={`whitespace-nowrap transition-all py-1 px-1.5 xl:py-2 xl:px-2.5 rounded-lg flex items-center gap-1 cursor-pointer uppercase text-[11px] xl:text-xs font-bold ${
                  activeMenu === 'secretaria'
                    ? 'text-[var(--hdr-accent)] bg-[var(--dash-surface)]/10'
                    : 'hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/5'
                }`}
                aria-expanded={activeMenu === 'secretaria'}
              >
                <span>Secretaria</span>
                <ChevronDown
                  style={{ color: activeMenu === 'secretaria' ? 'var(--hdr-accent)' : 'var(--hdr-gold-muted)' }}
                  className={`w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200 ${activeMenu === 'secretaria' ? 'rotate-180' : ''}`}
                />
              </button>

              {activeMenu === 'secretaria' && (
                <div
                  onMouseEnter={() => handleOpenMenu('secretaria')}
                  onMouseLeave={handleCloseMenu}
                  style={{
                    backgroundColor: 'var(--hdr-dropdown-bg)',
                    borderColor: 'var(--hdr-border)',
                  }}
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 rounded-2xl backdrop-blur-xl border shadow-2xl shadow-black/80 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-['']"
                >
                  <div style={{ borderColor: 'var(--hdr-border)' }} className="px-3 py-2 border-b mb-1">
                    <span style={{ color: 'var(--hdr-gold-muted)' }} className="text-[10px] uppercase tracking-wider font-bold block">
                      Atendimento & Comunicação
                    </span>
                    <span className="text-xs text-[#FAF6F0]/85 font-serif">
                      Secretaria Paroquial
                    </span>
                  </div>

                  {SECRETARIA_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--hdr-item-hover)] text-[#FAF6F0]/90 hover:text-[var(--hdr-accent)] transition-colors group"
                      >
                        <Icon style={{ color: 'var(--hdr-accent)' }} className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                          <span className="block text-xs font-bold normal-case">{item.title}</span>
                          <span className="block text-[10px] opacity-70 normal-case">{item.sub}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SUBMENU 3: A Catedral */}
            <div
              className="relative"
              onMouseEnter={() => handleOpenMenu('cathedral')}
              onMouseLeave={handleCloseMenu}
            >
              <button
                type="button"
                onClick={() => handleToggleMenu('cathedral')}
                className={`whitespace-nowrap transition-all py-1 px-1.5 xl:py-2 xl:px-2.5 rounded-lg flex items-center gap-1 cursor-pointer uppercase text-[11px] xl:text-xs font-bold ${
                  activeMenu === 'cathedral'
                    ? 'text-[var(--hdr-accent)] bg-[var(--dash-surface)]/10'
                    : 'hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/5'
                }`}
                aria-expanded={activeMenu === 'cathedral'}
              >
                <span>A Catedral</span>
                <ChevronDown
                  style={{ color: activeMenu === 'cathedral' ? 'var(--hdr-accent)' : 'var(--hdr-gold-muted)' }}
                  className={`w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200 ${activeMenu === 'cathedral' ? 'rotate-180' : ''}`}
                />
              </button>

              {activeMenu === 'cathedral' && (
                <div
                  onMouseEnter={() => handleOpenMenu('cathedral')}
                  onMouseLeave={handleCloseMenu}
                  style={{
                    backgroundColor: 'var(--hdr-dropdown-bg)',
                    borderColor: 'var(--hdr-border)',
                  }}
                  className="absolute top-full right-0 mt-2 w-72 rounded-2xl backdrop-blur-xl border shadow-2xl shadow-black/80 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-['']"
                >
                  <div style={{ borderColor: 'var(--hdr-border)' }} className="px-3 py-2 border-b mb-1">
                    <span style={{ color: 'var(--hdr-gold-muted)' }} className="text-[10px] uppercase tracking-wider font-bold block">
                      Institucional & Memória
                    </span>
                    <span className="text-xs text-[#FAF6F0]/85 font-serif">
                      Catedral Sagrado Coração de Jesus
                    </span>
                  </div>

                  {CATEDRAL_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeAllMenus}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--hdr-item-hover)] text-[#FAF6F0]/90 hover:text-[var(--hdr-accent)] transition-colors group"
                      >
                        <Icon style={{ color: 'var(--hdr-accent)' }} className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
                        <div>
                          <span className="block text-xs font-bold normal-case">{item.title}</span>
                          <span className="block text-[10px] opacity-70 normal-case">{item.sub}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* LINK DIRETO: Comunidades (12 CEBs) */}
            <Link
              href="/comunidades"
              onClick={closeAllMenus}
              className="whitespace-nowrap transition-all py-1 px-1.5 xl:py-2 xl:px-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer uppercase text-[11px] xl:text-xs font-bold hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/5"
            >
              <Church className="w-3.5 h-3.5" style={{ color: 'var(--hdr-gold-muted)' }} />
              <span>Comunidades</span>
            </Link>

            {/* ITEM DESTAQUE: Meu Espaço (Liberado na Fase 2 - Janeiro 2027) */}
            {isPhaseActive(2) && (
              <Link
                href="/meu-espaco"
                onClick={closeAllMenus}
                className="whitespace-nowrap hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/5 transition-all py-1 px-1.5 xl:py-2 xl:px-2.5 rounded-lg flex items-center gap-1 text-[#FFCC36] text-[11px] xl:text-xs font-bold"
              >
                <User className="w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0" />
                <span>Meu Espaço</span>
              </Link>
            )}
          </nav>

          {/* 3. Ações à Direita (Alinhadas rigorosamente à margem direita dos 1240px) */}
          <div className="flex items-center gap-1 sm:gap-1.5 xl:gap-2.5 shrink-0 z-20">
            {/* Botão Missa Ao Vivo (exibido somente quando há transmissão ao vivo ativa) */}
            {isLive && (
              <button
                onClick={onOpenLiveVideo}
                type="button"
                style={{
                  backgroundColor: 'var(--hdr-live-bg)',
                  borderColor: 'var(--hdr-live-border)',
                }}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-1 sm:gap-1.5 px-2 xl:px-3 py-1.5 xl:py-2 rounded-xl hover:brightness-115 border text-[#FAF6F0] text-[11px] xl:text-xs font-bold uppercase tracking-wider font-sans transition-all shadow-sm cursor-pointer min-h-[36px] xl:min-h-[38px]"
                title="Assistir Transmissão Oficial ao Vivo"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    style={{ backgroundColor: 'var(--hdr-live-dot)' }}
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  />
                  <span
                    style={{ backgroundColor: 'var(--hdr-live-dot)' }}
                    className="relative inline-flex rounded-full h-2 w-2"
                  />
                </span>
                <span className="whitespace-nowrap">Ao Vivo</span>
              </button>
            )}

            {/* Painel Admin (quando logado) - Ícone discreto em telas compactas e texto completo em telas 2xl */}
            {hasAdminSession && (
              <Link
                href="/admin"
                style={{
                  backgroundColor: 'var(--hdr-admin-bg)',
                  borderColor: 'var(--hdr-admin-border)',
                  color: 'var(--hdr-admin-text)',
                }}
                className="whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1 px-2 xl:px-3 py-1.5 xl:py-2 rounded-xl hover:brightness-115 border text-[11px] xl:text-xs font-bold uppercase tracking-wider font-sans transition-all shadow-sm cursor-pointer min-h-[36px] xl:min-h-[38px]"
                title="Voltar ao Painel Administrativo"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline">Admin</span>
              </Link>
            )}

            {/* Controle Compacto de Acessibilidade Tipográfica (A- / A+) para Desktop */}
            <div
              style={{ borderColor: 'var(--hdr-border)' }}
              className="hidden lg:inline-flex items-center rounded-xl border bg-[var(--dash-surface)]/10 p-0.5 shrink-0"
              role="group"
              aria-label="Ajustar tamanho da fonte"
            >
              <button
                type="button"
                onClick={() => handleFontSizeChange(fontSizeLevel === 'lg' ? 'md' : 'sm')}
                disabled={fontSizeLevel === 'sm'}
                title="Diminuir tamanho do texto"
                aria-label="Diminuir tamanho da fonte"
                className={`px-2 py-1 min-h-[32px] rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  fontSizeLevel === 'sm'
                    ? 'text-[var(--hdr-accent)] bg-[var(--dash-surface)]/15'
                    : 'text-[#FAF6F0]/85 hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/10'
                }`}
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => handleFontSizeChange(fontSizeLevel === 'sm' ? 'md' : 'lg')}
                disabled={fontSizeLevel === 'lg'}
                title="Aumentar tamanho do texto"
                aria-label="Aumentar tamanho da fonte"
                className={`px-2 py-1 min-h-[32px] rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  fontSizeLevel === 'lg'
                    ? 'text-[var(--hdr-accent)] bg-[var(--dash-surface)]/15'
                    : 'text-[#FAF6F0]/85 hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/10'
                }`}
              >
                A+
              </button>
            </div>

            {/* ☀️ / 🌙 Alternador de Tema: Posicionado à Extrema Direita com Total Isolamento e Destaque */}
            <ThemeToggle />

            {/* Botão Menu Hamburger para Mobile */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              type="button"
              style={{ color: 'var(--hdr-nav-text)' }}
              className="lg:hidden p-2 rounded-xl hover:text-[var(--hdr-accent)] hover:bg-[var(--dash-surface)]/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Abrir menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Gaveta Mobile */}
      <CathedralMobileDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        parishName={parishName}
        whatsappNumber={whatsappNumber}
        hasAdminSession={hasAdminSession}
        fontSizeLevel={fontSizeLevel}
        onFontSizeChange={handleFontSizeChange}
        onOpenLiveVideo={onOpenLiveVideo}
        isLive={isLive}
        themeOverride={themeOverride}
      />
    </>
  );
}

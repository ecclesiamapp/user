'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  Radio,
  Heart,
  Calendar,
  Church,
  User,
  Users,
  FileText,
  Bell,
  MessageCircle,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { ResolvedEventTheme } from '@/lib/events';
import { isPhaseActive } from '@/lib/release-config';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { ParishEmblem } from '@/components/brand/BrandContext';
import { ParishSocialButtons } from '@/components/home/FooterSocialLinks';

interface CathedralMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  parishName: string;
  whatsappNumber: string;
  hasAdminSession: boolean;
  fontSizeLevel: 'sm' | 'md' | 'lg';
  onFontSizeChange: (level: 'sm' | 'md' | 'lg') => void;
  onOpenLiveVideo?: () => void;
  isLive?: boolean;
  themeOverride?: ResolvedEventTheme;
}

export function CathedralMobileDrawer({
  isOpen,
  onClose,
  parishName,
  whatsappNumber,
  hasAdminSession,
  fontSizeLevel,
  onFontSizeChange,
  onOpenLiveVideo,
  isLive = false,
  themeOverride,
}: CathedralMobileDrawerProps) {
  if (!isOpen) return null;

  const t = themeOverride;
  const drawerBg = t ? t.pageBg : 'var(--brand-contrast-dark)';
  const surfaceBg = t ? t.surfaceBg : 'var(--brand-contrast-dark-deep)';
  const borderCol = t ? t.borderSubtle : '#22262B';
  const primaryCol = t ? t.primary : '#8B1E22';
  const accentCol = t ? t.secondary : '#FFCC36';
  const goldMuted = t ? t.secondary : '#C8A463';
  const ctaText = t ? t.ctaTextOnSecondary : '#2D1A16';

  return (
    <div className="fixed inset-0 z-50 lg:hidden animate-in fade-in duration-200">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside
        style={{ backgroundColor: drawerBg, borderColor: borderCol }}
        className="fixed inset-y-0 left-0 w-80 max-w-[85vw] border-r shadow-2xl flex flex-col justify-between p-6 z-50 overflow-y-auto"
      >
        <div className="space-y-6">
          {/* Topo do Drawer com Brasão e Fechar */}
          <div
            style={{ borderColor: borderCol }}
            className="flex items-center justify-between pb-4 border-b"
          >
            <div className="flex items-center gap-3">
              <ParishEmblem
                alt={parishName}
                variant="drawer"
                fallbackBoxStyle={{
                  background: `linear-gradient(135deg, ${primaryCol}, ${drawerBg})`,
                  borderColor: `${goldMuted}66`,
                  color: accentCol,
                }}
                fallbackBoxClassName="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                fallbackTextClassName="font-serif text-xl font-bold"
              />
              <div>
                <span className="block font-display text-lg font-bold text-[#FAF6F0] leading-tight">
                  {parishName}
                </span>
                <span style={{ color: goldMuted }} className="block text-xs mt-0.5">
                  Catedral Diocesana
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              type="button"
              className="p-2 rounded-xl text-[#94A3B8] hover:text-[#FAF6F0] hover:bg-[var(--dash-surface)]/10 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {hasAdminSession && (
            <Link
              href="/admin"
              onClick={onClose}
              style={{
                backgroundColor: `${accentCol}20`,
                borderColor: `${accentCol}55`,
                color: accentCol,
              }}
              className="flex items-center justify-between p-3.5 rounded-xl border font-bold text-xs uppercase tracking-wider shadow-sm min-h-[44px]"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Painel Administrativo</span>
              </div>
              <span className="text-[10px] font-normal">Voltar ➔</span>
            </Link>
          )}

          {/* Seletor de Acessibilidade & Tema */}
          <div
            style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
            className="rounded-xl p-3 border space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-[#CBD5E1] font-medium">Tamanho da Letra:</span>
              <div className="flex items-center gap-1.5">
                {(['sm', 'md', 'lg'] as const).map((lvl, idx) => {
                  const label = idx === 0 ? 'A-' : idx === 1 ? 'A' : 'A+';
                  const active = fontSizeLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onFontSizeChange(lvl)}
                      style={
                        active
                          ? { backgroundColor: goldMuted, color: ctaText }
                          : { backgroundColor: drawerBg, color: '#94A3B8' }
                      }
                      className="px-2.5 py-1 rounded-lg font-bold cursor-pointer"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[#CBD5E1] font-medium">Tema Visual:</span>
              <ThemeToggle variant="segmented" />
            </div>
          </div>

          {/* Destaque Principal: Meu Espaço Paroquial */}
          <Link
            href="/meu-espaco"
            onClick={onClose}
            style={{
              backgroundColor: `${accentCol}18`,
              borderColor: `${accentCol}66`,
            }}
            className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border shadow-sm hover:brightness-110 transition-all min-h-[52px]"
          >
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: `${accentCol}25`, color: accentCol }}
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              >
                <User className="w-4 h-4" />
              </div>
              <div>
                <span style={{ color: accentCol }} className="block text-sm font-bold leading-tight">
                  Meu Espaço Paroquial
                </span>
                <span className="block text-xs text-[#CBD5E1] mt-0.5">
                  Meus agendamentos e intenções
                </span>
              </div>
            </div>
            <span style={{ color: accentCol }} className="text-sm font-bold shrink-0">
              ➔
            </span>
          </Link>

          {/* Links de Navegação */}
          <div className="space-y-5">
            <div>
              <span className="block text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                Liturgia & Vida
              </span>
              <ul className="space-y-1">
                {[
                  { href: '/agenda-liturgica', icon: Calendar, label: 'Agenda Litúrgica' },
                  { href: '/folhetos', icon: FileText, label: 'Folhetos das Santas Missas' },
                  { href: '/comunidades', icon: Church, label: '12 Comunidades (CEBs)' },
                  { href: '/historia', icon: BookOpen, label: 'Nossa História & Catedral' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[#F4F3EF] hover:opacity-90 transition-opacity text-sm font-medium min-h-[44px]"
                      >
                        <Icon className="w-4 h-4 shrink-0" style={{ color: goldMuted }} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                Secretaria & Pastorais
              </span>
              <ul className="space-y-1">
                {[
                  { href: '/secretaria', icon: User, label: 'Secretaria & Atendimento' },
                  { href: '/avisos', icon: Bell, label: 'Avisos da Catedral' },
                  ...(isPhaseActive(3)
                    ? [{ href: '/movimentos', icon: Users, label: 'Movimentos (ECC, EAC, EJC)' }]
                    : []),
                  { href: '/historia#parocos', icon: Sparkles, label: 'O Pároco (Pe. Irineu)' },
                  { href: '/noticias', icon: FileText, label: 'Notícias da PASCOM' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[#F4F3EF] hover:opacity-90 transition-opacity text-sm font-medium min-h-[44px]"
                      >
                        <Icon className="w-4 h-4 shrink-0" style={{ color: goldMuted }} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {/* Rodapé do Drawer */}
        <div style={{ borderColor: borderCol }} className="pt-4 border-t space-y-3">
          <div className="flex justify-center">
            <ParishSocialButtons compact accentColor={accentCol} borderColor={goldMuted} />
          </div>

          {isLive && (
            <button
              onClick={() => {
                onClose();
                onOpenLiveVideo?.();
              }}
              type="button"
              style={{ backgroundColor: primaryCol }}
              className="w-full py-2.5 px-4 rounded-xl hover:brightness-110 text-[#FAF6F0] text-xs font-bold flex items-center justify-center gap-2 shadow-sm min-h-[44px] cursor-pointer"
            >
              <Radio className="w-4 h-4 animate-pulse" style={{ color: accentCol }} />
              <span>Assistir Missa Ao Vivo</span>
            </button>
          )}

          <a
            href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=Olá,%20gostaria%20de%20informações%20da%20secretaria%20da%20Catedral.`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
            className="w-full py-2 px-4 rounded-xl text-[#25D366] text-xs font-semibold flex items-center justify-center gap-2 border min-h-[44px]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp da Secretaria</span>
          </a>

          <Link
            href="/admin"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl bg-transparent text-[#94A3B8] hover:text-[#FAF6F0] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors min-h-[44px]"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Acesso Administrativo (Clero & Secretaria)</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Menu, 
  ExternalLink, 
  Plus, 
  Church, 
  Calendar, 
  Inbox, 
  MapPin, 
  FileText, 
  Newspaper, 
  BookOpen, 
  ImageIcon, 
  HeartHandshake, 
  Settings,
  ShieldCheck,
  CalendarDays,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';

import { LiturgicalSticker } from './LiturgicalSticker';
import { AdminCommunitySwitcher } from './AdminCommunitySwitcher';

interface AdminTopBarProps {
  onOpenMobileMenu: () => void;
}


const ROUTE_TITLES: Record<string, { title: string; category: string; icon: React.ElementType }> = {
  '/admin': { title: 'Visão Geral', category: 'Painel Geral', icon: Church },
  '/admin/superadmin': { title: 'Hub SaaS Master', category: 'Governança Multi-Paróquia', icon: ShieldCheck },
  '/admin/secretaria': { title: 'Secretaria & Inscrições', category: 'Atendimento Pastoral', icon: Inbox },
  '/admin/programacao': { title: 'Festas & Solenidades', category: 'Liturgia', icon: CalendarDays },
  '/admin/horarios': { title: 'Horários de Missa', category: 'Liturgia', icon: Calendar },
  '/admin/comunidades': { title: '12 Comunidades (CEBs)', category: 'Estrutura Paroquial', icon: MapPin },
  '/admin/folhetos': { title: 'Folhetos Litúrgicos', category: 'Liturgia', icon: FileText },
  '/admin/conteudo': { title: 'Avisos & Notícias', category: 'Comunicação', icon: Newspaper },
  '/admin/mensagens': { title: 'Palavra do Pároco/Bispo', category: 'Comunicação', icon: BookOpen },
  '/admin/galerias': { title: 'Galerias & Fotos', category: 'Mídia', icon: ImageIcon },
  '/admin/dizimo': { title: 'Pastoral do Dízimo • Sou do Sagrado', category: 'Pastoral & Evangelização', icon: HeartHandshake },
  '/admin/configuracoes': { title: 'Identidade & Contato', category: 'Configurações', icon: Settings },
};

export function AdminTopBar({ onOpenMobileMenu }: AdminTopBarProps) {
  const pathname = usePathname();
  const { activeParish, logout } = useAdminCommunity();
  const isSuperadminRoute = pathname.startsWith('/admin/superadmin');

  const currentRoute = isSuperadminRoute
    ? {
        title: 'Hub SaaS Master (Superadmin)',
        category: 'Ecclesiam SaaS • Governança Multi-Tenant',
        icon: ShieldCheck,
      }
    : ROUTE_TITLES[pathname] || {
        title: 'Painel Administrativo',
        category: activeParish?.name || 'Gestão Paroquial',
        icon: Church,
      };
  const Icon = currentRoute.icon;

  return (
    <header className="sticky top-0 z-30 bg-[var(--dash-surface)]/95 backdrop-blur-md border-b border-[var(--dash-border)] px-3 sm:px-8 py-2.5 sm:py-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        {/* Lado Esquerdo: Botão Mobile + Breadcrumb Inteligente */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)] hover:bg-[var(--dash-surface-secondary)] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Abrir menu de navegação"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="hidden sm:flex w-8 h-8 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] items-center justify-center font-bold shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dash-text-muted)] hidden sm:block truncate">
                {currentRoute.category}
              </div>
              <h1 className="text-sm sm:text-base font-bold text-[var(--dash-text-primary)] leading-tight truncate">
                {currentRoute.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Lado Direito: Ações Rápidas & Multi-Comunidades Tenant Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {isSuperadminRoute ? (
          <>
            {/* Atalho para alternar para a visão paroquial da paróquia ativa */}
            <Link href="/admin">
              <Button
                size="sm"
                variant="outline"
                className="text-xs font-bold rounded-xl flex items-center gap-1.5 border-[var(--dash-border)] hover:bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)]"
              >
                <Church className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span className="hidden md:inline">Abrir Painel da Paróquia:</span>
                <span className="truncate max-w-[140px] font-bold text-[var(--primary)]">
                  {activeParish?.name || 'Catedral'}
                </span>
              </Button>
            </Link>

            {/* Badge de Governança Global */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-bold text-emerald-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>SaaS Master</span>
            </div>
          </>
        ) : (
          <>
            {/* Seletor de Contexto Multi-Comunidades (inline em >= sm) */}
            <div className="hidden sm:block">
              <AdminCommunitySwitcher />
            </div>

            {/* Sticker Litúrgico Solene */}
            <LiturgicalSticker />

            {/* Atalho para Simular Agendamento do Fiel */}
            <Link
              href="/secretaria/agendamentos"
              target="_blank"
              className="hidden lg:flex"
            >
              <Button
                size="sm"
                variant="outline"
                className="text-xs font-semibold rounded-xl flex items-center gap-1.5 border-[var(--dash-border)]"
              >
                <Plus className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>Novo Agendamento</span>
              </Button>
            </Link>

            {/* Ver Portal do Fiel */}
            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex"
            >
              <Button
                size="sm"
                className="text-xs font-semibold rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white flex items-center gap-1.5"
              >
                <span>Portal do Fiel</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </>
        )}

        {/* Status de Conexão */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-600">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="hidden sm:inline">Online</span>
        </div>

        {/* Botão Rápido de Logout Seguro */}
        <button
          type="button"
          onClick={logout}
          title="Encerrar sessão e sair"
          aria-label="Encerrar sessão"
          className="p-2 rounded-xl border border-[var(--dash-border)] text-[var(--dash-text-muted)] hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
        </div>
      </div>

      {/* Linha 2 Mobile: Seletor de Comunidade sem espremer o cabeçalho */}
      {!isSuperadminRoute && (
        <div className="sm:hidden pt-1.5 border-t border-[var(--dash-border)]/60 flex items-center justify-between gap-2">
          <AdminCommunitySwitcher />
          <Link
            href="/"
            target="_blank"
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--primary)] text-white text-[11px] font-semibold min-h-[34px]"
          >
            <span>Portal</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      )}
    </header>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Church,
  Calendar,
  Newspaper,
  HeartHandshake,
  Settings,
  ShieldCheck,
  MapPin,
  BookOpen,
  FileText,
  Image as ImageIcon,
  X,
  Sparkles,
  Inbox,
  Palette,
  Scroll,
  QrCode,
  CalendarDays,
  Building2,
  Users,
  Mail,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAdminAppearance } from '@/components/admin/context/AdminAppearanceContext';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';
import { ParishEmblem } from '@/components/brand/BrandContext';
import { AdminSidebarFooter } from './AdminSidebarFooter';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
}

interface NavGroup {
  id: string;
  category?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'quick',
    items: [
      { href: '/admin', label: 'Visão Geral', icon: Church, exact: true },
      { href: '/admin/secretaria', label: 'Secretaria & Inscrições', icon: Inbox },
      { href: '/admin/assistente-ia', label: 'Assistente IA', icon: Sparkles },
    ],
  },
  {
    id: 'liturgy',
    category: 'Liturgia & Comunidades',
    collapsible: true,
    defaultOpen: true,
    items: [
      { href: '/admin/programacao', label: 'Festas & Solenidades', icon: CalendarDays },
      { href: '/admin/horarios', label: 'Programação Paroquial', icon: Calendar },
      { href: '/admin/comunidades', label: '12 Comunidades', icon: MapPin },
      { href: '/admin/folhetos', label: 'Folhetos Litúrgicos', icon: FileText },
      { href: '/admin/movimentos', label: 'Movimentos', icon: Users },
    ],
  },
  {
    id: 'pastoral',
    category: 'Comunicação Pastoral',
    collapsible: true,
    defaultOpen: true,
    items: [
      { href: '/admin/conteudo', label: 'Avisos & Notícias', icon: Newspaper },
      { href: '/admin/mensagens', label: 'Palavra do Pároco/Bispo', icon: BookOpen },
      { href: '/admin/galerias', label: 'Galerias & Fotos', icon: ImageIcon },
      { href: '/admin/historia', label: 'História & Memória', icon: Scroll },
      { href: '/admin/dizimo', label: 'Pastoral do Dízimo', icon: HeartHandshake },
      { href: '/admin/materiais-impressao', label: 'Cartazes & Bancos', icon: QrCode },
    ],
  },
  {
    id: 'settings',
    category: 'Administração',
    collapsible: true,
    defaultOpen: false,
    items: [
      { href: '/admin/emails', label: 'E-mails & Caixas Postais', icon: Mail },
      { href: '/admin/usuarios', label: 'Gestão de Usuários', icon: ShieldCheck },
      { href: '/admin/configuracoes', label: 'Dados da Paróquia', icon: Settings },
      { href: '/admin/aparencia', label: 'Tema Litúrgico', icon: Palette },
    ],
  },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AdminSidebar({ mobileOpen, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = React.useState<Record<string, boolean>>({
    settings: true,
  });

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const { liturgicalColoringEnabled, liturgy } = useAdminAppearance();
  const {
    parishes,
    activeParish,
    setActiveParishId,
    currentUser,
    hasModulePermission,
    selectedCommunity,
    logout,
  } = useAdminCommunity();

  const isSuperadminRoute =
    pathname.startsWith('/admin/superadmin') || pathname.startsWith('/admin/marca');

  const activeNavGroups = React.useMemo<NavGroup[]>(() => {
    if (currentUser?.role === 'coordenador_ceb') {
      const cebItems: NavItem[] = [
        { href: '/admin/comunidades', label: 'Minha Comunidade', icon: MapPin, exact: true },
      ];
      if (hasModulePermission('horarios')) cebItems.push({ href: '/admin/horarios', label: 'Programação Paroquial', icon: Calendar });
      if (hasModulePermission('avisos')) cebItems.push({ href: '/admin/conteudo', label: 'Avisos da Comunidade', icon: Newspaper });
      if (hasModulePermission('galerias')) cebItems.push({ href: '/admin/galerias', label: 'Fotos & Galerias', icon: ImageIcon });
      if (hasModulePermission('dizimo')) cebItems.push({ href: '/admin/dizimo', label: 'Pastoral do Dízimo', icon: HeartHandshake });
      return [{ id: 'ceb', category: selectedCommunity?.name || 'Painel da Comunidade', items: cebItems }];
    }

    if (currentUser?.role === 'pascom') {
      return [
        {
          id: 'pascom',
          category: 'Comunicação & PASCOM',
          items: [
            { href: '/admin', label: 'Visão Geral', icon: Church, exact: true },
            { href: '/admin/conteudo', label: 'Avisos & Notícias', icon: Newspaper },
            { href: '/admin/programacao', label: 'Festas & Solenidades', icon: CalendarDays },
            { href: '/admin/movimentos', label: 'Movimentos', icon: Users },
            { href: '/admin/galerias', label: 'Galerias & Fotos', icon: ImageIcon },
            { href: '/admin/mensagens', label: 'Palavra do Pároco/Bispo', icon: BookOpen },
            { href: '/admin/historia', label: 'História & Memória', icon: Scroll },
            { href: '/admin/materiais-impressao', label: 'Cartazes & Bancos', icon: QrCode },
            { href: '/admin/assistente-ia', label: 'Assistente IA', icon: Sparkles },
          ],
        },
      ];
    }

    if (currentUser?.role === 'secretaria') {
      return NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.href !== '/admin/usuarios'),
      }));
    }

    if (currentUser?.role === 'superadmin') {
      if (isSuperadminRoute) {
        return [
          {
            id: 'saas-master',
            category: 'Governança SaaS',
            items: [{ href: '/admin/superadmin', label: 'Hub SaaS Master', icon: Building2, exact: true }],
          },
          {
            id: 'saas-parish',
            category: activeParish?.name || 'Catedral',
            items: [{ href: '/admin', label: 'Entrar no Painel Paroquial', icon: Church, exact: true }],
          },
        ];
      }

      return [
        {
          id: 'saas-back',
          items: [{ href: '/admin/superadmin', label: '← Hub SaaS Master', icon: Building2, exact: true }],
        },
        ...NAV_GROUPS,
      ];
    }

    return NAV_GROUPS;
  }, [currentUser, hasModulePermission, selectedCommunity, isSuperadminRoute, activeParish?.name]);

  const activeStyle = React.useMemo(() => {
    if (!liturgicalColoringEnabled) {
      return {
        container: 'bg-[#8B1E22] text-[#FAF6F0] font-semibold border border-[#FFA82A]/50 shadow-sm',
        icon: 'text-[#FFCC36]',
        text: 'text-[#FAF6F0] font-semibold',
      };
    }

    const colorMap: Record<string, { container: string; icon: string; text: string }> = {
      verde: { container: 'bg-emerald-800/90 text-[#FAF6F0] font-semibold border border-emerald-400/50 shadow-sm', icon: 'text-emerald-200', text: 'text-[#FAF6F0] font-semibold' },
      roxo: { container: 'bg-purple-900/90 text-[#FAF6F0] font-semibold border border-purple-400/50 shadow-sm', icon: 'text-purple-200', text: 'text-[#FAF6F0] font-semibold' },
      vermelho: { container: 'bg-rose-900/90 text-[#FAF6F0] font-semibold border border-rose-400/50 shadow-sm', icon: 'text-rose-200', text: 'text-[#FAF6F0] font-semibold' },
      rosa: { container: 'bg-pink-800/90 text-[#FAF6F0] font-semibold border border-pink-400/50 shadow-sm', icon: 'text-pink-200', text: 'text-[#FAF6F0] font-semibold' },
    };

    return (
      colorMap[liturgy.corLiturgica] || {
        container: 'bg-[#FFFFFF] text-slate-800 font-bold border-2 border-[#FFA82A] shadow-sm',
        icon: 'text-[#FFA82A]',
        text: 'text-slate-800 font-bold',
      }
    );
  }, [liturgicalColoringEnabled, liturgy.corLiturgica]);

  const toggleGroup = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const parishDisplayTitle = activeParish?.name || 'Painel Paroquial';

  const sidebarContent = (
    <div className="h-full flex flex-col overflow-hidden bg-[#16181B] text-[#EAE3D9] select-none">
      {/* Header Fixo */}
      <div className="shrink-0 px-4 py-3.5 border-b border-[#262A30] flex items-center justify-between bg-[#131417]">
        {isSuperadminRoute ? (
          <Link href="/admin/superadmin" className="flex items-center gap-2.5 group overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
              <img
                src="/images/brand/ea-negativo.webp"
                alt="Ecclesiam App"
                width={24}
                height={24}
                style={{ width: 24, height: 24, objectFit: 'contain' }}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="overflow-hidden">
              <h2 className="text-[13px] font-bold truncate text-[#FAF6F0]">Ecclesiam SaaS</h2>
              <p className="text-xs text-emerald-400 truncate">ecclesiamapp.com.br</p>
            </div>
          </Link>
        ) : (
          <Link href="/admin" className="flex items-center gap-2.5 group overflow-hidden">
            <ParishEmblem
              alt={parishDisplayTitle}
              variant="drawer"
              fallbackBoxClassName="w-9 h-9 rounded-xl bg-[#681317] border border-[#C8A463]/40 flex items-center justify-center text-[#FFCC36] shrink-0"
              fallbackTextClassName="font-serif text-lg font-bold leading-none"
            />
            <div className="overflow-hidden">
              <h2 title={parishDisplayTitle} className="text-[13px] font-bold truncate text-[#FAF6F0]">
                {parishDisplayTitle}
              </h2>
              <p className="text-xs text-[#9E988F] truncate">
                {selectedCommunity
                  ? selectedCommunity.name
                  : currentUser?.role === 'pascom'
                  ? 'Painel da PASCOM'
                  : 'Painel da Paróquia'}
              </p>
            </div>
          </Link>
        )}

        <button
          type="button"
          onClick={onCloseMobile}
          className="md:hidden p-2 rounded-xl text-[#7E838B] hover:text-[#FAF6F0] hover:bg-[var(--dash-surface)]/10 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Área de Navegação Rolável */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3 text-[13px]">
        {activeNavGroups.map((group) => {
          const hasActiveChild = group.items.some((item) =>
            item.exact ? pathname === item.href : pathname.startsWith(item.href)
          );
          const isCollapsed = Boolean(group.collapsible && collapsedGroups[group.id] && !hasActiveChild);

          return (
            <div key={group.id} className="space-y-0.5">
              {group.category && (
                group.collapsible ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={!isCollapsed}
                    className="w-full px-2.5 py-1 flex items-center justify-between text-xs font-medium text-[#7E838B] hover:text-[#D2CBC1] transition-colors cursor-pointer"
                  >
                    <span>{group.category}</span>
                    <ChevronDown
                      className={cn('w-3.5 h-3.5 transition-transform duration-150', isCollapsed && '-rotate-90')}
                    />
                  </button>
                ) : (
                  <span className="px-2.5 py-1 text-xs font-medium text-[#7E838B] block">
                    {group.category}
                  </span>
                )
              )}

              {!isCollapsed && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isCurrentRoute = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                    const isActive = pendingHref ? pendingHref === item.href : isCurrentRoute;
                    const Icon = item.icon;
                    const isSaaSItem = item.href.startsWith('/admin/superadmin');

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          if (!isCurrentRoute) setPendingHref(item.href);
                          onCloseMobile();
                        }}
                        className={cn(
                          'relative flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-colors min-h-[44px] md:min-h-[36px] group',
                          isActive
                            ? (isSaaSItem
                                ? 'bg-emerald-800/90 text-[#FAF6F0] font-semibold border border-emerald-400/50 shadow-sm'
                                : activeStyle.container)
                            : 'text-[#B5AEA4] hover:text-[#FAF6F0] hover:bg-[var(--dash-surface)]/[0.05] font-normal'
                        )}
                      >
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0 transition-colors',
                            isActive
                              ? (isSaaSItem ? 'text-emerald-200' : activeStyle.icon)
                              : 'text-[#7E838B] group-hover:text-[#D2CBC1]'
                          )}
                        />
                        <span className={cn('truncate', isActive && !isSaaSItem ? activeStyle.text : '')}>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer Fixo */}
      <div className="shrink-0">
        <AdminSidebarFooter
          currentUser={currentUser}
          selectedCommunity={selectedCommunity}
          parishes={parishes}
          activeParish={activeParish}
          onSelectParish={setActiveParishId}
          onLogout={logout}
        />
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 shrink-0 bg-[#16181B] border-r border-[#262A30] z-40">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
          <div className="fixed inset-0 bg-[#07090E]/80 transition-opacity" onClick={onCloseMobile} />
          <div className="fixed inset-y-0 left-0 w-4/5 max-w-xs bg-[#16181B] border-r border-[#262A30] shadow-2xl flex flex-col z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

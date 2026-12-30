'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Church,
  MapPin,
  Map as MapIcon,
  LayoutGrid,
  Filter,
  Sparkles,
  X
} from 'lucide-react';
import { Community, MassSchedule } from '@/types';
import { CommunityCard } from './CommunityCard';
import { CommunitiesMap } from './CommunitiesMap';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

interface CommunitiesDirectoryProps {
  communities: Community[];
  schedules?: MassSchedule[];
}

type CategoryFilter = 'todas' | 'matriz' | 'cebs' | 'grupos';

export function CommunitiesDirectory({ communities, schedules = [] }: CommunitiesDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('todas');
  const [viewMode, setViewMode] = useState<'grid' | 'map' | 'both'>('grid');
  const [focusedCommunityId, setFocusedCommunityId] = useState<string | undefined>(undefined);
  const [mapFocusTrigger, setMapFocusTrigger] = useState(0);

  const categoryCounts = useMemo(() => {
    let matriz = 0;
    let grupos = 0;
    let cebs = 0;
    for (const comm of communities) {
      const isMatriz = comm.is_headquarters;
      const isGrupo =
        comm.name.toLowerCase().includes('grupo') ||
        comm.name.toLowerCase().includes('reflexão');
      if (isMatriz) matriz += 1;
      else if (isGrupo) grupos += 1;
      else cebs += 1;
    }
    return { matriz, cebs, grupos };
  }, [communities]);

  // Filtros combinados de busca e categoria
  const filteredCommunities = useMemo(() => {
    return communities.filter((comm) => {
      // 1. Filtro de Categoria
      const isMatriz = comm.is_headquarters;
      const isGrupo = comm.name.toLowerCase().includes('grupo') || comm.name.toLowerCase().includes('reflexão');

      if (selectedCategory === 'matriz' && !isMatriz) return false;
      if (selectedCategory === 'cebs' && (isMatriz || isGrupo)) return false;
      if (selectedCategory === 'grupos' && !isGrupo) return false;

      // 2. Filtro de Busca Textual
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase().trim();
      const matchName = comm.name.toLowerCase().includes(query);
      const matchPatron = comm.patron_saint?.toLowerCase().includes(query) || false;
      const matchNeighborhood = comm.neighborhood?.toLowerCase().includes(query) || false;
      const matchAddress = comm.address?.toLowerCase().includes(query) || false;
      const matchCity = comm.city.toLowerCase().includes(query);

      return matchName || matchPatron || matchNeighborhood || matchAddress || matchCity;
    });
  }, [communities, searchQuery, selectedCategory]);

  const handleSelectOnMap = (community: Community) => {
    setFocusedCommunityId(community.id);
    setMapFocusTrigger((prev) => prev + 1);
    if (viewMode === 'grid') {
      setViewMode('both');
    }
    // Aguarda a montagem do container do mapa antes do scroll suave
    setTimeout(() => {
      const mapElement = document.getElementById('mapa-diocesano');
      if (mapElement) {
        mapElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Barra de Filtros, Busca & Modos de Visualização */}
      <div className="bg-[var(--dash-surface)] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[var(--dash-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          {/* Campo de Busca Rápida */}
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--dash-text-muted)]" />
            <input
              type="text"
              placeholder="Buscar por comunidade, padroeiro, bairro..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--dash-bg)] border border-[var(--dash-border)] text-sm text-[var(--dash-text-primary)] placeholder-[var(--dash-text-muted)] focus:outline-none focus:ring-2 focus:ring-[#8B1E22]/40 transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dash-text-muted)] hover:text-[var(--dash-text-primary)]"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Alternância de Modo de Visualização com Pílula Deslizante */}
          <SegmentedControl
            ariaLabel="Modo de visualização das comunidades"
            variant="surface"
            value={viewMode}
            onChange={setViewMode}
            className="flex items-center gap-1.5 self-start md:self-auto bg-[var(--dash-bg)]"
            buttonClassName="py-1.5 font-semibold gap-1.5 min-h-[40px]"
            options={[
              {
                value: 'grid',
                label: 'Cards',
                icon: <LayoutGrid className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                value: 'map',
                label: 'Mapa',
                icon: <MapIcon className="w-3.5 h-3.5 shrink-0" />,
              },
              {
                value: 'both',
                label: 'Ambos',
                icon: <Church className="w-3.5 h-3.5 shrink-0" />,
                className: 'hidden sm:flex',
              },
            ]}
          />
        </div>

        {/* Chips de Categoria Litúrgica */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--dash-border)]">
          <span className="text-xs font-semibold text-[var(--dash-text-muted)] flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" />
            Filtrar:
          </span>

          <button
            onClick={() => setSelectedCategory('todas')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all min-h-[36px] ${
              selectedCategory === 'todas'
                ? 'bg-[#8B1E22] text-white shadow-2xs'
                : 'bg-[var(--dash-bg)] text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface)] border border-[var(--dash-border)]'
            }`}
          >
            Todas as Comunidades ({communities.length})
          </button>

          <button
            onClick={() => setSelectedCategory('matriz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all min-h-[36px] ${
              selectedCategory === 'matriz'
                ? 'bg-[#8B1E22] text-white shadow-2xs'
                : 'bg-[var(--dash-bg)] text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface)] border border-[var(--dash-border)]'
            }`}
          >
            Catedral ({categoryCounts.matriz})
          </button>

          <button
            onClick={() => setSelectedCategory('cebs')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all min-h-[36px] ${
              selectedCategory === 'cebs'
                ? 'bg-[#8B1E22] text-white shadow-2xs'
                : 'bg-[var(--dash-bg)] text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface)] border border-[var(--dash-border)]'
            }`}
          >
            Comunidades Eclesiais ({categoryCounts.cebs})
          </button>

          <button
            onClick={() => setSelectedCategory('grupos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all min-h-[36px] ${
              selectedCategory === 'grupos'
                ? 'bg-[#8B1E22] text-white shadow-2xs'
                : 'bg-[var(--dash-bg)] text-[var(--dash-text-secondary)] hover:bg-[var(--dash-surface)] border border-[var(--dash-border)]'
            }`}
          >
            Grupos de Reflexão ({categoryCounts.grupos})
          </button>
        </div>
      </div>

      {/* Seção do Mapa Diocesano (Modo Map ou Both) */}
      {(viewMode === 'map' || viewMode === 'both') && (
        <section id="mapa-diocesano" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[var(--dash-text-primary)]">
              Localização Geográfica das Comunidades
            </h3>
            <span className="text-xs text-[var(--dash-text-muted)]">
              Pins com GPS e integração Google Maps/Waze
            </span>
          </div>

          <CommunitiesMap
            communities={filteredCommunities}
            selectedCommunityId={focusedCommunityId}
            focusTrigger={mapFocusTrigger}
          />
        </section>
      )}

      {/* Seção da Grade de Cards (Modo Grid ou Both) */}
      {(viewMode === 'grid' || viewMode === 'both') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[var(--dash-text-muted)]">
              Exibindo <span className="font-bold text-[var(--dash-text-primary)]">{filteredCommunities.length}</span> de {communities.length} comunidades
            </p>
          </div>

          {filteredCommunities.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCommunities.map((community) => (
                <CommunityCard
                  key={community.id}
                  community={community}
                  schedules={schedules}
                  onSelectOnMap={handleSelectOnMap}
                />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl bg-[var(--dash-surface)] border border-[var(--dash-border)] space-y-3">
              <Church className="w-10 h-10 text-[var(--dash-text-muted)] mx-auto" />
              <h4 className="font-cinzel text-base font-bold text-[var(--dash-text-primary)]">
                Nenhuma comunidade encontrada
              </h4>
              <p className="text-xs text-[var(--dash-text-muted)] max-w-sm mx-auto">
                Tente buscar por outro termo ou limpe os filtros para visualizar as 12 comunidades da Catedral.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('todas');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#8B1E22] text-white hover:bg-[#721C24] transition-colors"
              >
                Limpar Filtros
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

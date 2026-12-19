'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, AlertCircle, Calendar, Edit3, Printer, RefreshCw, Loader2 } from 'lucide-react';
import { Announcement } from '@/types';
import { AnnouncementModal } from '@/components/admin/conteudo/AnnouncementModal';
import { PulpitNoticesPrintModal } from '@/components/admin/shared/PulpitNoticesPrintModal';
import {
  buildCatedralPulpitItems,
  CommunityWithNotices,
} from '@/lib/announcements/community-notices';
import { createClient } from '@/utils/supabase/client';
import { AdminPageSkeleton } from '@/components/admin/shared/AdminPageSkeleton';
import { ParishImage } from '@/components/ui/ParishImage';
import {
  computeExpirationFromPreset,
  formatBrasiliaDateBr,
  getAnnouncementValidityStatus,
} from '@/lib/announcements/validity';
import { stripBlockMarkers } from '@/lib/announcements/content-blocks';

const DEFAULT_PARISH_ID = 'c0000000-0000-0000-0000-000000000001';

export default function ConteudoAdminPage() {
  const [newsList, setNewsList] = useState<Announcement[]>([]);
  const [communitiesWithNotices, setCommunitiesWithNotices] = useState<CommunityWithNotices[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pulpitOpen, setPulpitOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const [{ data, error }, { data: cebsData }] = await Promise.all([
        supabase
          .from('announcements')
          .select('*')
          .eq('parish_id', DEFAULT_PARISH_ID)
          .is('community_id', null)
          .order('published_at', { ascending: false }),
        supabase
          .from('communities')
          .select('id, name, notices')
          .eq('parish_id', DEFAULT_PARISH_ID)
          .eq('is_active', true),
      ]);

      if (!error && data) {
        setNewsList(data as Announcement[]);
      }
      if (cebsData) {
        setCommunitiesWithNotices(cebsData as CommunityWithNotices[]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: Announcement) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSave = async (data: Partial<Announcement>) => {
    const supabase = createClient();
    if (editingItem) {
      const { error } = await supabase
        .from('announcements')
        .update({
          title: data.title,
          content: data.content,
          category: data.category || 'aviso',
          image_url: data.image_url || null,
          is_urgent: !!data.is_urgent,
          starts_at: data.starts_at ?? null,
          expires_at: data.expires_at ?? null,
          read_at_pulpit: data.read_at_pulpit ?? true,
        })
        .eq('id', editingItem.id);
      if (error) throw error;
    } else {
      const slugBase = (data.title || 'aviso')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const { error } = await supabase.from('announcements').insert({
        parish_id: DEFAULT_PARISH_ID,
        title: data.title || '',
        slug: `${slugBase}-${Date.now().toString().slice(-5)}`,
        content: data.content || '',
        category: data.category || 'aviso',
        image_url: data.image_url || null,
        is_urgent: !!data.is_urgent,
        starts_at: data.starts_at ?? new Date().toISOString(),
        expires_at: data.expires_at ?? null,
        read_at_pulpit: data.read_at_pulpit ?? true,
        published_at: new Date().toISOString(),
        is_active: true,
      });
      if (error) throw error;
    }
    await loadAnnouncements();
  };

  const handleRenewSevenDays = async (item: Announcement) => {
    const supabase = createClient();
    const nextExpires = computeExpirationFromPreset('7d');
    const { error } = await supabase
      .from('announcements')
      .update({ expires_at: nextExpires, is_active: true })
      .eq('id', item.id);
    if (!error) await loadAnnouncements();
  };

  const pulpitItems = buildCatedralPulpitItems(newsList, communitiesWithNotices);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--dash-border)] pb-5">
        <div>
          <h1 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[var(--dash-text-primary)]">
            Avisos & Notícias Pastorais
          </h1>
          <p className="text-xs sm:text-sm text-[var(--dash-text-secondary)] mt-1 font-sans">
            Publique avisos do Púlpito com prazo de validade automático e notícias da Catedral.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPulpitOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface)] hover:bg-[var(--dash-surface-hover)] text-[var(--dash-text-primary)] font-bold text-xs shadow-xs transition-all min-h-[44px] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#8B1E22] dark:text-[#FFA82A]" />
            <span>Imprimir Avisos do Púlpito (A4)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B1E22] to-[#6E161A] text-white font-bold text-xs shadow-md hover:brightness-110 transition-all min-h-[44px] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Publicação</span>
          </button>
        </div>
      </div>

      {loading ? (
        <AdminPageSkeleton variant="cards" cardsCount={6} hideHeader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {newsList.map((news) => {
            const validity = getAnnouncementValidityStatus(news);
            const badgeClass =
              validity.status === 'active'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : validity.status === 'scheduled'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                : 'bg-stone-500/10 text-[var(--dash-text-secondary)] border-stone-500/20';

            return (
              <div
                key={news.id}
                className="p-5 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#FFA82A]/40 transition-all"
              >
                <div className="space-y-3">
                  {news.image_url && (
                    <div className="relative h-36 w-full rounded-xl overflow-hidden bg-black/30">
                      <ParishImage
                        src={news.image_url}
                        alt={news.title}
                        variant="landscape"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#FFA82A]/10 text-[#B75319] dark:text-[#FFA82A] border border-[#FFA82A]/20">
                      {news.category}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${badgeClass}`}>
                        {validity.label}
                      </span>
                      {news.is_urgent && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
                          <AlertCircle className="w-3 h-3" />
                          Urgente
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="font-cinzel text-base font-bold text-[var(--dash-text-primary)] line-clamp-2">
                    {news.title}
                  </h2>

                  <p className="text-xs text-[var(--dash-text-secondary)] line-clamp-3 font-sans">
                    {stripBlockMarkers(news.content)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--dash-border)] text-xs text-[var(--dash-text-secondary)]">
                  <span className="flex items-center gap-1 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-[#FFA82A]" />
                    {formatBrasiliaDateBr(news.published_at)}
                  </span>

                  <div className="flex items-center gap-3">
                    {validity.status === 'expired' && (
                      <button
                        type="button"
                        onClick={() => handleRenewSevenDays(news)}
                        className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 min-h-[36px] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Renovar +7d</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(news)}
                      className="text-[#8B1E22] dark:text-[#FFA82A] font-bold hover:underline flex items-center gap-1 min-h-[36px] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AnnouncementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        announcement={editingItem}
      />

      <PulpitNoticesPrintModal
        isOpen={pulpitOpen}
        onClose={() => setPulpitOpen(false)}
        items={pulpitItems}
      />
    </div>
  );
}

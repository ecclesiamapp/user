'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Save,
  Palette,
  Phone,
  Share2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { SocialIcon } from '@/components/home/FooterSocialLinks';
import { ParishBackupCard } from '@/components/admin/configuracoes/ParishBackupCard';
import { createClient } from '@/utils/supabase/client';
import { useAdminCommunity } from '@/components/admin/context/AdminCommunityContext';
import {
  CATEDRAL_PARISH_ID,
  DEFAULT_BRAND_IDENTITY,
  BrandIdentity,
  ParishSocialLinks,
} from '@/lib/brand';

export default function ConfiguracoesAdminPage() {
  const { activeParish } = useAdminCommunity();
  const targetParishId = activeParish?.id || CATEDRAL_PARISH_ID;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [name, setName] = useState('Catedral do Sagrado Coração de Jesus');
  const [diocese, setDiocese] = useState('Diocese de Colatina');
  const [address, setAddress] = useState('Praça da Catedral, s/n - Centro, Colatina/ES');
  const [whatsappNumber, setWhatsappNumber] = useState('(27) 3722-1234');
  const [pixKey, setPixKey] = useState('secretaria@catedral.org.br');
  const [pixKeyType, setPixKeyType] = useState<'email' | 'cnpj' | 'phone' | 'random'>('email');
  const [brandIdentity, setBrandIdentity] = useState<BrandIdentity>(DEFAULT_BRAND_IDENTITY);
  const [socialLinks, setSocialLinks] = useState<ParishSocialLinks>({
    instagram: '',
    youtube: 'https://www.youtube.com/@catedraldecolatina',
    facebook: '',
    tiktok: '',
    whatsapp: '',
  });

  useEffect(() => {
    const supabase = createClient();
    async function loadParish() {
      try {
        const { data, error } = await supabase
          .from('parishes')
          .select('name, diocese, address, whatsapp_number, pix_key, pix_key_type, brand_identity')
          .eq('id', targetParishId)
          .single();

        if (!error && data) {
          if (data.name) setName(data.name);
          if (data.diocese) setDiocese(data.diocese);
          if (data.address) setAddress(data.address);
          if (data.whatsapp_number) setWhatsappNumber(data.whatsapp_number);
          if (data.pix_key) setPixKey(data.pix_key);
          if (data.pix_key_type) setPixKeyType(data.pix_key_type);
          if (data.brand_identity) {
            const bi = data.brand_identity as BrandIdentity;
            setBrandIdentity(bi);
            if (bi.social_links) {
              setSocialLinks({
                instagram: bi.social_links.instagram || '',
                youtube: bi.social_links.youtube || '',
                facebook: bi.social_links.facebook || '',
                tiktok: bi.social_links.tiktok || '',
                whatsapp: bi.social_links.whatsapp || '',
              });
            }
          }
        }
      } catch (err) {
        console.error('[ConfiguracoesAdminPage] Erro ao carregar dados:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadParish();
  }, [targetParishId]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setFeedback(null);

      const normalizeSocialUrl = (raw?: string) => {
        const trimmed = (raw || '').trim();
        if (!trimmed) return '';
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        return `https://${trimmed.replace(/^\/+/, '')}`;
      };

      const supabase = createClient();
      const updatedIdentity: BrandIdentity = {
        ...brandIdentity,
        social_links: {
          instagram: normalizeSocialUrl(socialLinks.instagram),
          youtube: normalizeSocialUrl(socialLinks.youtube),
          facebook: normalizeSocialUrl(socialLinks.facebook),
          tiktok: normalizeSocialUrl(socialLinks.tiktok),
          whatsapp: normalizeSocialUrl(socialLinks.whatsapp),
        },
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('parishes')
        .update({
          name: name.trim(),
          diocese: diocese.trim(),
          address: address.trim(),
          whatsapp_number: whatsappNumber.trim(),
          pix_key: pixKey.trim(),
          pix_key_type: pixKeyType,
          brand_identity: updatedIdentity,
        })
        .eq('id', targetParishId);

      if (error) throw error;

      setBrandIdentity(updatedIdentity);
      await fetch('/api/admin/brand/revalidate', { method: 'POST' }).catch(() => {});

      setFeedback({
        type: 'success',
        text: 'Dados da paróquia e redes sociais publicados no portal com sucesso!',
      });
      setTimeout(() => setFeedback(null), 5000);
    } catch (err) {
      console.error('[ConfiguracoesAdminPage] Erro ao salvar:', err);
      setFeedback({
        type: 'error',
        text: 'Não foi possível salvar as alterações. Verifique sua conexão e permissões.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[360px] text-[var(--dash-text-muted)] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
        <p className="text-xs font-semibold">Carregando dados da paróquia...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--dash-text-primary)]">
            Dados da Paróquia & Redes Sociais
          </h1>
          <p className="text-sm text-[var(--dash-text-secondary)] mt-1">
            Gerencie as informações institucionais, canais de atendimento e redes sociais exibidas no rodapé do portal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:opacity-95 transition-all shadow-sm cursor-pointer min-h-[44px] disabled:opacity-60"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? 'Salvando...' : 'Salvar Alterações'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-500'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identidade Institucional */}
        <div className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold flex items-center gap-2 text-[var(--dash-text-primary)]">
              <Palette className="w-4 h-4 text-[var(--primary)]" />
              <span>Dados Institucionais</span>
            </h2>
            <Link
              href="/admin/marca"
              className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>Editar Cores & Logos</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                Nome Oficial da Paróquia
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                Diocese / Arquidiocese
              </label>
              <input
                type="text"
                value={diocese}
                onChange={(e) => setDiocese(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                Endereço Completo
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>
        </div>

        {/* Contato e Secretaria */}
        <div className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-sm space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2 text-[var(--dash-text-primary)]">
            <Phone className="w-4 h-4 text-[var(--primary)]" />
            <span>Contato da Secretaria e PIX</span>
          </h2>

          <div className="space-y-4 text-sm">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                WhatsApp da Secretaria
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                Chave PIX Oficial
              </label>
              <input
                type="text"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div>
              <label className="block font-medium mb-1.5 text-[var(--dash-text-primary)]">
                Tipo de Chave PIX
              </label>
              <select
                value={pixKeyType}
                onChange={(e) => setPixKeyType(e.target.value as typeof pixKeyType)}
                className="dash-select w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                <option value="email">E-mail</option>
                <option value="cnpj">CNPJ</option>
                <option value="phone">Telefone</option>
                <option value="random">Chave Aleatória</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Seção Dedicada: Redes Sociais da Paróquia (exibidas no rodapé) */}
      <div className="p-6 rounded-2xl bg-[var(--dash-surface)] border border-[var(--dash-border)] shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2 text-[var(--dash-text-primary)]">
            <Share2 className="w-4 h-4 text-[var(--primary)]" />
            <span>Redes Sociais da Paróquia (Rodapé do Portal)</span>
          </h2>
          <p className="text-xs text-[var(--dash-text-secondary)] mt-0.5">
            Cole a URL completa (começando com https://). Apenas as redes preenchidas serão exibidas no rodapé público.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="flex items-center gap-1.5 font-medium mb-1.5 text-[var(--dash-text-primary)]">
              <SocialIcon network="instagram" className="w-4 h-4 text-pink-500" />
              <span>Instagram</span>
            </label>
            <input
              type="url"
              value={socialLinks.instagram || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, instagram: e.target.value }))}
              placeholder="https://instagram.com/catedraldecolatina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 font-medium mb-1.5 text-[var(--dash-text-primary)]">
              <SocialIcon network="youtube" className="w-4 h-4 text-rose-500" />
              <span>YouTube Oficial</span>
            </label>
            <input
              type="url"
              value={socialLinks.youtube || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, youtube: e.target.value }))}
              placeholder="https://www.youtube.com/@catedraldecolatina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 font-medium mb-1.5 text-[var(--dash-text-primary)]">
              <SocialIcon network="facebook" className="w-4 h-4 text-blue-500" />
              <span>Facebook</span>
            </label>
            <input
              type="url"
              value={socialLinks.facebook || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, facebook: e.target.value }))}
              placeholder="https://facebook.com/catedraldecolatina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 font-medium mb-1.5 text-[var(--dash-text-primary)]">
              <SocialIcon network="tiktok" className="w-4 h-4 text-[var(--dash-text-primary)]" />
              <span>TikTok</span>
            </label>
            <input
              type="url"
              value={socialLinks.tiktok || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, tiktok: e.target.value }))}
              placeholder="https://tiktok.com/@catedraldecolatina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center gap-1.5 font-medium mb-1.5 text-[var(--dash-text-primary)]">
              <SocialIcon network="whatsapp" className="w-4 h-4 text-emerald-500" />
              <span>Canal / Comunidade WhatsApp (Opcional)</span>
            </label>
            <input
              type="url"
              value={socialLinks.whatsapp || ''}
              onChange={(e) => setSocialLinks((prev) => ({ ...prev, whatsapp: e.target.value }))}
              placeholder="https://whatsapp.com/channel/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--dash-border)] bg-[var(--dash-surface-secondary)] text-[var(--dash-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
        </div>
      </div>

      {/* Backup Dedicado Multi-Tenant da Paróquia (visível apenas para Pároco e Superadmin) */}
      <ParishBackupCard />
    </div>
  );
}

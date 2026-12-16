'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { LiturgicalColor, inferLiturgicalSeason } from '@/lib/liturgy';
import { LITURGY_SIM_STORAGE_KEY, LITURGY_SIM_EVENT } from '@/components/brand/BrandContext';

export interface LiturgicalStatus {
  tempoLiturgico: string;
  corLiturgica: LiturgicalColor;
  celebracaoTitulo: string;
  dataExtensa: string;
}

interface AdminAppearanceContextType {
  liturgicalColoringEnabled: boolean;
  setLiturgicalColoringEnabled: (enabled: boolean) => void;
  liturgy: LiturgicalStatus;
  canonicalLiturgy: LiturgicalStatus;
  loadingLiturgy: boolean;
  isSimulating: boolean;
  previewColor: (color: LiturgicalColor, tempo?: string, celebracao?: string) => void;
  resetToCanonical: () => void;
  fallbackModalOpen: boolean;
  setFallbackModalOpen: (open: boolean) => void;
}

const DEFAULT_LITURGY: LiturgicalStatus = {
  tempoLiturgico: 'Tempo Comum',
  corLiturgica: 'verde',
  celebracaoTitulo: '28ª Semana do Tempo Comum',
  dataExtensa: 'Tempo Comum da Igreja Católica',
};

const AdminAppearanceContext = createContext<AdminAppearanceContextType>({
  liturgicalColoringEnabled: true,
  setLiturgicalColoringEnabled: () => {},
  liturgy: DEFAULT_LITURGY,
  canonicalLiturgy: DEFAULT_LITURGY,
  loadingLiturgy: false,
  isSimulating: false,
  previewColor: () => {},
  resetToCanonical: () => {},
  fallbackModalOpen: false,
  setFallbackModalOpen: () => {},
});

export function AdminAppearanceProvider({ children }: { children: React.ReactNode }) {
  const [liturgicalColoringEnabled, setLiturgicalColoringState] = useState<boolean>(true);
  const [canonicalLiturgy, setCanonicalLiturgy] = useState<LiturgicalStatus>(DEFAULT_LITURGY);
  const [activeLiturgy, setActiveLiturgy] = useState<LiturgicalStatus>(DEFAULT_LITURGY);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [loadingLiturgy, setLoadingLiturgy] = useState<boolean>(true);
  const [fallbackModalOpen, setFallbackModalOpen] = useState<boolean>(false);

  const pathname = usePathname();
  const prevPathnameRef = useRef<string | null>(null);
  const isSimulatingRef = useRef<boolean>(false);

  useEffect(() => {
    isSimulatingRef.current = isSimulating;
  }, [isSimulating]);

  // 1. Carregar preferência salva no LocalStorage e eventual simulação ativa na sessão
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ecclesiam_liturgical_coloring');
      if (saved !== null) {
        setLiturgicalColoringState(saved === 'true');
      }

      const simRaw = localStorage.getItem(LITURGY_SIM_STORAGE_KEY);
      if (simRaw) {
        const parsed = JSON.parse(simRaw) as {
          colorName?: LiturgicalColor;
          season?: string;
          celebracao?: string;
          expiresAt?: number;
        };
        if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
          localStorage.removeItem(LITURGY_SIM_STORAGE_KEY);
        } else if (parsed?.colorName) {
          isSimulatingRef.current = true;
          setIsSimulating(true);
          setActiveLiturgy({
            tempoLiturgico: parsed.season || 'Simulação Litúrgica',
            corLiturgica: parsed.colorName,
            celebracaoTitulo: parsed.celebracao || 'Modo de Demonstração Visual',
            dataExtensa: 'Visualização Temporária',
          });
        }
      }
    } catch (e) {
      console.warn('Erro ao ler preferência de aparência:', e);
    }
  }, []);

  // 2. Carregar liturgia do dia via /api/liturgia
  useEffect(() => {
    async function fetchLiturgy() {
      try {
        setLoadingLiturgy(true);
        const res = await fetch('/api/liturgia');
        if (res.ok) {
          const data = await res.json();
          const colorRaw = (data.colorName || 'verde').toLowerCase();
          
          let parsedColor: LiturgicalColor = 'verde';
          if (colorRaw.includes('verm') || colorRaw.includes('red')) parsedColor = 'vermelho';
          else if (colorRaw.includes('rox') || colorRaw.includes('purple')) parsedColor = 'roxo';
          else if (colorRaw.includes('bran') || colorRaw.includes('dour') || colorRaw.includes('white')) parsedColor = 'branco';
          else if (colorRaw.includes('ros') || colorRaw.includes('pink')) parsedColor = 'rosa';

          const parsedTempo = inferLiturgicalSeason(
            data.celebrationTitle || '',
            data.data,
            data.colorName
          );

          const canonicalObj: LiturgicalStatus = {
            tempoLiturgico: parsedTempo,
            corLiturgica: parsedColor,
            celebracaoTitulo: data.celebrationTitle || 'Liturgia Diária Oficial',
            dataExtensa: data.data || 'Hoje',
          };

          setCanonicalLiturgy(canonicalObj);
          if (!isSimulatingRef.current) {
            setActiveLiturgy(canonicalObj);
          }
        }
      } catch (err) {
        console.warn('Erro ao carregar dados litúrgicos:', err);
      } finally {
        setLoadingLiturgy(false);
      }
    }

    fetchLiturgy();
  }, []);

  // 3. Mantém simulação ativa durante a sessão para o Admin poder navegar e inspecionar o portal
  useEffect(() => {
    prevPathnameRef.current = pathname;
  }, [pathname]);

  // 4. Limpeza de simulação ao descarregar a página (F5 ou fechar aba)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (isSimulatingRef.current) {
        setIsSimulating(false);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const setLiturgicalColoringEnabled = (enabled: boolean) => {
    setLiturgicalColoringState(enabled);
    try {
      localStorage.setItem('ecclesiam_liturgical_coloring', String(enabled));
    } catch (e) {
      console.warn('Erro ao salvar preferência:', e);
    }
  };

  /**
   * Ativa a simulação de uma cor litúrgica específica (refletida no Admin e no Portal Público)
   */
  const previewColor = (
    color: LiturgicalColor, 
    tempo: string = 'Simulação Litúrgica', 
    celebracao: string = 'Modo de Demonstração Visual'
  ) => {
    isSimulatingRef.current = true;
    setIsSimulating(true);
    setActiveLiturgy({
      tempoLiturgico: tempo,
      corLiturgica: color,
      celebracaoTitulo: celebracao,
      dataExtensa: 'Visualização Temporária',
    });
    try {
      localStorage.setItem(
        LITURGY_SIM_STORAGE_KEY,
        JSON.stringify({
          colorName: color,
          season: tempo,
          celebracao,
          expiresAt: Date.now() + 2 * 60 * 60 * 1000,
        })
      );
      window.dispatchEvent(new Event(LITURGY_SIM_EVENT));
    } catch {
      // ignore storage errors
    }
  };

  /**
   * Restaura o tema para a liturgia canônica de hoje
   */
  const resetToCanonical = () => {
    isSimulatingRef.current = false;
    setIsSimulating(false);
    setActiveLiturgy(canonicalLiturgy);
    try {
      localStorage.removeItem(LITURGY_SIM_STORAGE_KEY);
      localStorage.removeItem('ecclesiam_advent_sim_mode');
      window.dispatchEvent(new Event(LITURGY_SIM_EVENT));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <AdminAppearanceContext.Provider
      value={{
        liturgicalColoringEnabled,
        setLiturgicalColoringEnabled,
        liturgy: activeLiturgy,
        canonicalLiturgy,
        loadingLiturgy,
        isSimulating,
        previewColor,
        resetToCanonical,
        fallbackModalOpen,
        setFallbackModalOpen,
      }}
    >
      {children}
    </AdminAppearanceContext.Provider>
  );
}

export function useAdminAppearance() {
  return useContext(AdminAppearanceContext);
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLiturgicalContext } from '@/components/brand/BrandContext';

/**
 * Barra de progresso superior fina (2px), não bloqueante, para transição entre rotas.
 * Sem dependências externas; usa aceleração CSS nativa (Mobile-First).
 */
export function RouteProgressBar() {
  const pathname = usePathname();
  const { theme: liturgicalTheme } = useLiturgicalContext();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const prevPathnameRef = useRef(pathname);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (safetyRef.current) clearTimeout(safetyRef.current);
  };

  // Completa e oculta quando a rota muda
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      clearTimers();
      setProgress(100);
      timerRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    }
  }, [pathname]);

  // Inicia a barra ao clicar em links internos
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      try {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;

        clearTimers();
        setVisible(true);
        setProgress(25);
        timerRef.current = setTimeout(() => setProgress(75), 90);
        safetyRef.current = setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 6000);
      } catch {
        // Ignora URLs inválidas
      }
    };

    document.addEventListener('click', handleClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
      clearTimers();
    };
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[100] h-1 bg-black/15 pointer-events-none"
    >
      <div
        className="h-full transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
          background: `linear-gradient(90deg, ${liturgicalTheme.hex} 0%, ${liturgicalTheme.hexSoft} 75%, #FAF6F0 100%)`,
          boxShadow: `0 0 12px ${liturgicalTheme.hexSoft}CC, 0 1px 6px ${liturgicalTheme.hex}80`,
        }}
      />
    </div>
  );
}

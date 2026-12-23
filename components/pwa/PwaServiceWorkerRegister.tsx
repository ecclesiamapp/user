'use client';

import { useEffect } from 'react';

/**
 * Registra o Service Worker leve (/sw.js) no navegador do fiel para leitura offline segura.
 */
export function PwaServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let registration: ServiceWorkerRegistration | undefined;

    const checkForUpdates = () => {
      if (registration) {
        registration.update().catch(() => undefined);
      }
    };

    const registerSw = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        checkForUpdates();
      } catch {
        // Modo privado ou políticas de rede restritas não devem interromper a navegação
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (document.readyState === 'complete') {
      void registerSw();
    } else {
      window.addEventListener('load', registerSw, { once: true });
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('load', registerSw);
    };
  }, []);

  return null;
}

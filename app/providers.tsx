'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLangStore } from '../store/langStore';
import { rehydrateAuth } from '../store/authStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const { switchLanguage } = useLangStore();

  useEffect(() => {
    // ── 1. Restore auth session from localStorage ─────────────────────────────
    rehydrateAuth(null as any);

    // Sync cookie with localStorage (port collision / new origin isolation)
    if (typeof window !== 'undefined') {
      const mockAuth = document.cookie.split('; ').find(row => row.startsWith('mock_auth='))?.split('=')[1];
      const savedUser = localStorage.getItem('erp_user');
      if (mockAuth === '1' && !savedUser) {
        document.cookie = 'mock_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        window.location.href = '/login';
        return;
      }
    }

    // ── 2. Apply saved language preference ───────────────────────────────────
    const savedLang = (localStorage.getItem('apex-lang') as 'ar' | 'en') || 'ar';
    switchLanguage(savedLang);

    // ── 3. Force Light Mode Globally ─────────────────────────────────────────
    document.documentElement.classList.remove('dark');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once after hydration — intentionally no deps

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

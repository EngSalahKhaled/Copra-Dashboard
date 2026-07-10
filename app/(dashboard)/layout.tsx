'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useLangStore } from '@/store/langStore';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { lang } = useLangStore();

  return (
    <div className="flex w-full min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <Header />
        <main className={`p-8 flex-1 flex flex-col gap-8 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

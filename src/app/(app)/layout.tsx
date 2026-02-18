'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { usePostStore } from '@/store/usePostStore';
import { cn } from '@/lib/utils';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isGenerating = usePostStore((state) => state.isGenerating);

  return (
    <div className="flex h-screen bg-base-black overflow-hidden relative">
      {/* Ambient background — always present */}
      <div className="ambient-bg" aria-hidden="true">
        <div
          className={cn(
            'ambient-blob-gold',
            isGenerating && 'generating'
          )}
        />
        <div
          className={cn(
            'ambient-blob-teal',
            isGenerating && 'generating'
          )}
        />
      </div>

      {/* Noise texture overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative z-10">
        <Header />
        <main className="flex-1 overflow-y-auto bg-base-snow/50 p-8 pt-6 relative z-10 scroll-smooth">
          <div className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

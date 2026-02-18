'use client';

import * as React from 'react';
import { usePostStore } from '@/store/usePostStore';
import { cn } from '@/lib/utils';

/**
 * High-fidelity atmospheric background component.
 * Features drifting radial blobs and a silk noise texture.
 * Intensifies during active generation.
 */
export function AmbientBackground() {
  const isGenerating = usePostStore((state) => state.isGenerating);

  return (
    <div className="ambient-bg pointer-events-none fixed inset-0 isolate overflow-hidden">
      {/* Studio Softbox Light */}
      <div 
        className={cn(
          "absolute top-[-20%] left-1/2 w-[140%] h-[60%] -translate-x-1/2 transition-all duration-3000 ease-in-out bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.8)_0%,transparent_70%)]",
          isGenerating ? "opacity-100 translate-y-4" : "opacity-60 translate-y-0"
        )} 
      />

      {/* Studio Floor Shadow */}
      <div className="absolute bottom-0 left-0 right-0 h-[30%] bg-gradient-to-t from-[#C8C8CC]/20 to-transparent pointer-events-none" />

      {/* High-Fidelity Silk Texture */}
      <div className="noise-overlay opacity-[0.01]" />
      
      {/* Subtle Studio Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.03)_100%)]" />
    </div>
  );
}

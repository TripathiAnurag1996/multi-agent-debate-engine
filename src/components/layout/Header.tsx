import { User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';

/**
 * Top Header for the dashboard area.
 * Contains the primary brand anchor and page context.
 */
export function Header() {
  const pathname = usePathname();

  // Determine page title based on route
  const getPageContext = () => {
    if (pathname.startsWith('/dashboard')) return { title: 'Dashboard' };
    if (pathname.startsWith('/generate')) return { title: 'Generate Post' };
    if (pathname.startsWith('/posts')) return { title: 'Post Library' };
    if (pathname.startsWith('/settings/voice-training')) return { title: 'Voice Training' };
    if (pathname.startsWith('/settings')) return { title: 'Settings' };
    return { title: 'Workspace' };
  };

  const context = getPageContext();

  return (
    <header className="flex h-16 items-center justify-between border-b border-surface-3 bg-white/60 pl-6 pr-8 backdrop-blur-xl z-30">
      {/* Left: Brand Anchor + Page Context */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <img 
            src="/consensus-logo.png" 
            alt="Consensus" 
            className="h-7 w-7 shrink-0 object-contain rounded-md"
          />
          <span className="text-[16px] font-black tracking-tighter text-brand-charcoal font-display italic">
            CONSENSUS
          </span>
        </div>

        <div className="h-4 w-px bg-surface-3 opacity-30" />

        <div className="flex items-center text-text-secondary">
          <h1 className="text-[13px] font-bold tracking-tight font-display text-text-primary/70">
            {context.title}
          </h1>
        </div>
      </div>

      {/* Right: Actions (Tertiary) */}
      <div className="flex items-center">
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-surface-2 transition-all">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-surface-3 to-surface-4 border border-white/20 shadow-sm">
            <User className="h-4 w-4 text-text-secondary" />
          </div>
        </Button>
      </div>
    </header>
  );
}

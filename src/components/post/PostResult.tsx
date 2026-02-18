'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Copy, Check, Clock, Eye, BarChart2, Share2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { formatLinkedInCharCount, estimateReadingTime, sanitizeAgentContent } from '@/lib/utils';

interface PostResultProps {
  content: string;
  engagementScore: number;
  wordCount: number;
}

/**
 * Final post display component.
 * Features copy-to-clipboard, character count limits, and engagement metrics.
 */
export function PostResult({ content, engagementScore }: PostResultProps) {
  const [copied, setCopied] = useState(false);

  // Consistently sanitize content for all display and functionality
  const sanitizedContent = sanitizeAgentContent(content);

  const handleCopy = () => {
    navigator.clipboard.writeText(sanitizedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Card className="p-0 border-surface-3 shadow-studio bg-white/60 backdrop-blur-3xl overflow-hidden">
        {/* Header Actions */}
        <div className="flex items-center justify-between border-b border-surface-3 p-5 bg-black/[0.02]">
          <div className="flex gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-meta">LinkedIn Draft</span>
              <span className="text-sm font-bold text-text-primary">Optimized for Engagement</span>
            </div>
          </div>
          <Button 
            variant={copied ? "secondary" : "primary"} 
            size="sm" 
            onClick={handleCopy}
            leftIcon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            className="h-10 px-6 font-bold"
          >
            {copied ? 'Copied!' : 'Copy to LinkedIn'}
          </Button>
        </div>

        {/* Debate Summary Callout */}
        <div className="px-8 py-6 bg-brand-gold/[0.03] border-b border-surface-3 space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span className="text-[11px] font-black text-brand-gold uppercase tracking-wider">Debate Summary</span>
          </div>
          <p className="text-[13px] leading-relaxed text-text-secondary italic">
            This draft was refined through 5 rounds of agent critique, prioritizing structural clarity and viral hook density while maintaining your authentic brand voice.
          </p>
        </div>

        {/* Content Area */}
        <div className="p-10">
          <div className="whitespace-pre-wrap font-sans text-[16px] leading-[1.8] text-text-primary selection:bg-brand-gold/20 flex flex-col gap-6">
            {sanitizedContent}
          </div>
        </div>

        {/* Footer Stats */}
        <div className="flex flex-wrap items-center gap-8 border-t border-surface-3 p-6 bg-black/[0.02]">
          <div className="flex items-center gap-2 text-[11px] font-bold text-text-meta">
            <Clock className="h-3.5 w-3.5 text-brand-teal" />
            <span>{estimateReadingTime(sanitizedContent)} READ</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-text-meta">
            <Eye className="h-3.5 w-3.5 text-brand-gold" />
            <span>{formatLinkedInCharCount(sanitizedContent?.length || 0)} CHARACTERS</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-meta">Consensus:</span>
            <div className="flex items-center gap-2 rounded-full bg-brand-teal px-3 py-1 text-white shadow-sm shadow-brand-teal/20">
              <BarChart2 className="h-3.5 w-3.5" />
              <span className="text-xs font-black">{engagementScore}%</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Sharing / Export Options - De-emphasized */}
      <div className="flex justify-center gap-4">
        <button className="text-[11px] font-bold text-text-tertiary hover:text-text-primary transition-colors flex items-center gap-2">
          <Share2 className="h-3.5 w-3.5" />
          EXPORT AS PDF
        </button>
        <div className="w-1 h-1 rounded-full bg-surface-3 mt-1" />
        <button className="text-[11px] font-bold text-text-tertiary hover:text-text-primary transition-colors flex items-center gap-2">
          <BarChart2 className="h-3.5 w-3.5" />
          SYSTEM ANALYSIS
        </button>
      </div>
    </div>
  );
}

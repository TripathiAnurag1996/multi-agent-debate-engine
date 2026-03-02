'use client';

import { useState } from 'react';
import { usePostStore } from '@/store/usePostStore';
import { useVoiceStore } from '@/store/useVoiceStore';
import { DebateViewer } from '@/components/debate/DebateViewer';
import { PostResult } from '@/components/post/PostResult';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ArrowLeft, Sparkles, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

/**
 * Main Generation Experience page.
 * Orchestrates the transition from Input -> Debate -> Result.
 */
export default function GeneratePostPage() {
  const { isGenerating, generatedPost, startGeneration, resetGeneration, error, consensusScore, isRevealed } = usePostStore();
  const [brief, setBrief] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('');

  const { voiceProfile } = useVoiceStore();

  const handleGenerate = async () => {
    if (!brief || brief.length < 30) return;
    await startGeneration(brief, { audience, tone, voiceProfile: voiceProfile || undefined });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back to Dashboard
          </Button>
        </Link>
        {generatedPost && (
          <Button variant="outline" size="sm" onClick={() => resetGeneration()} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Start Over
          </Button>
        )}
      </div>

      {!isGenerating && !generatedPost ? (
        /* Input State... (remains same) */
        <div className="reading-container space-y-16">
          {/* AI Agent Introduction Section - Relocated to Top */}
          <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-1000">
            <div className="text-center space-y-1.5">
              <h3 className="text-lg font-display font-black text-brand-charcoal uppercase tracking-widest">Meet Your AI Panel</h3>
              <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-text-tertiary">5 Specialized Experts. One Unified Output.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { name: 'Creative Agent', role: 'Drafts & synthesizes your post', img: '/creator_avatar.png' },
                { name: 'Logic Agent', role: 'Strengthens structure & coherence', img: '/logic_avatar.png' },
                { name: 'Critic Agent', role: 'Challenges weak arguments', img: '/critic_avatar.png' },
                { name: 'Audience Agent', role: 'Optimizes for engagement', img: '/audience_avatar.png' },
                { name: 'Precision Agent', role: 'Enforces tone & removes clichés', img: '/precision_avatar.png' },
              ].map((agent) => (
                <Card 
                  key={agent.name} 
                  variant="default"
                  className={cn(
                    "p-5 flex flex-col items-center text-center gap-4 transition-all duration-500 bg-white/60",
                    isGenerating ? "opacity-30 grayscale scale-95 pointer-events-none" : "hover:shadow-md hover:-translate-y-1"
                  )}
                >
                  <div className="relative group">
                    <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-white shadow-studio ring-4 ring-brand-primary/5">
                      <img src={agent.img} alt={agent.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-brand-teal border-2 border-white shadow-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-brand-charcoal">{agent.name}</h4>
                    <p className="text-[10px] leading-relaxed font-medium text-text-tertiary px-1">{agent.role}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-surface-3/30">
            <h1 className="text-h1">Craft Your Post</h1>
            <p className="text-text-secondary">Provide a brief to deploy your expert ensemble.</p>
            {/* Chips */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                { id: 'story', label: 'Share a story', prompt: 'I want to share a story about...' },
                { id: 'question', label: 'Ask a question', prompt: 'I want to ask my audience about...' },
                { id: 'stance', label: 'Take a stance', prompt: 'I believe that...' },
                { id: 'concept', label: 'Teach a concept', prompt: 'Here is how you can...' }
              ].map((intent) => (
                <button
                  key={intent.id}
                  onClick={() => setBrief(prev => prev || intent.prompt)}
                  className="px-4 py-2 rounded-full border border-surface-3 bg-white hover:bg-surface-4 text-text-secondary text-sm font-medium transition-all hover:border-brand-primary/50"
                >
                  {intent.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-10">
            <Card className="p-8 border-surface-3 bg-white/60 shadow-studio relative overflow-visible">
              <div className="space-y-6">
                <div className="relative group">
                  <textarea
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="e.g. Share the story of how my first startup failed due to lack of product-market fit and what I learned about listening to customers..."
                    className="w-full min-h-[240px] rounded-xl border border-surface-3 bg-base-snow p-8 text-[16px] leading-relaxed text-text-primary placeholder:text-text-disabled focus:outline-none focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary/40 transition-all resize-none shadow-inner"
                    disabled={isGenerating}
                  />
                  <div className="absolute -bottom-6 right-0 text-meta opacity-60">
                    {brief.length} / 500 characters
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div className="space-y-3">
                    <Input label="Target Audience" placeholder="Founders, HR Lead..." value={audience} onChange={(e) => setAudience(e.target.value)} disabled={isGenerating} className="bg-white" />
                    <div className="flex flex-wrap gap-1.5">
                      {["Founders", "Tech Leaders", "Product Managers", "Non-Tech", "HR Teams", "Career Seekers"].map((a) => (
                        <button key={a} type="button" onClick={() => setAudience(a)} className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider transition-all ${audience === a ? "bg-brand-primary border-brand-primary text-white shadow-sm shadow-brand-primary/20" : "border-surface-3 bg-white text-text-tertiary hover:border-brand-primary/30 hover:text-brand-primary"}`}>{a}</button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Input label="Tone" placeholder="Vulnerable, Humorous..." value={tone} onChange={(e) => setTone(e.target.value)} disabled={isGenerating} className="bg-white" />
                    <div className="flex flex-wrap gap-1.5">
                      {["Vulnerable", "Thought-Provoking", "Bold", "Educational", "Controversial"].map((t) => (
                        <button key={t} type="button" onClick={() => setTone(t)} className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider transition-all ${tone === t ? "bg-brand-teal border-brand-teal text-white shadow-sm shadow-brand-teal/20" : "border-surface-3 bg-white text-text-tertiary hover:border-brand-teal/30 hover:text-brand-teal"}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>


            <div className="flex flex-col gap-4">
              <Button type="button" variant="generate" size="lg" className="h-16 text-lg tracking-tight" onClick={handleGenerate} disabled={brief.length < 30 || isGenerating} isLoading={isGenerating} loadingText="Deploying Ensemble..." rightIcon={<Sparkles className="h-5 w-5" />}>
                Start Agent Debate
              </Button>
              <p className="text-center text-meta opacity-50">
                {isGenerating ? "Activating Agents..." : "System will deploy 5 specialized agents to refine your content."}
              </p>
            </div>
            {error && <div className="p-4 rounded-xl bg-error/5 border border-error/10 text-error text-sm"><strong>Error:</strong> {error}</div>}
          </form>
        </div>
      ) : (
        /* Debate / Result State */
        <div className="reading-container space-y-12">
          <DebateViewer />
          
          {generatedPost && isRevealed && (
            <div className="space-y-6 pt-12 border-t border-surface-2 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <PostResult 
                content={(generatedPost as { content: string })?.content || ""} 
                engagementScore={consensusScore || 85} 
                wordCount={250} 
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

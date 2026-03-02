'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useVoiceStore } from '@/store/useVoiceStore';
import { Sparkles, Wand2, Trash2, Plus, Info, AlertCircle } from 'lucide-react';

/**
 * Voice Training Center page.
 * Allows users to paste professional writing samples to train the AI persona.
 * Displays the current linguistic profile.
 */
export default function VoiceTrainingPage() {
  const { 
    samples, 
    voiceProfile, 
    isTraining, 
    error, 
    updateSample, 
    addSample, 
    removeSample, 
    trainVoice 
  } = useVoiceStore();

  const profileMarkers = [
    { 
      label: 'Tone', 
      value: voiceProfile?.toneScore !== undefined ? `${Math.round(voiceProfile.toneScore * 100)}% Casual` : '70% Casual', 
      progress: (voiceProfile?.toneScore ?? 0.7) * 100 
    },
    { 
      label: 'Complexity', 
      value: voiceProfile?.vocabularyLevel ?? 'Accessible', 
      progress: voiceProfile?.vocabularyLevel === 'Technical' ? 80 : 40 
    },
    { 
      label: 'Storytelling', 
      value: voiceProfile?.storytellingStyle ?? 'Personal', 
      progress: (voiceProfile?.storytellingStyle === 'Personal' ? 0.85 : 0.4) * 100 
    },
    { 
      label: 'Emoji Usage', 
      value: voiceProfile?.emojiFrequency !== undefined ? (voiceProfile.emojiFrequency > 0.5 ? 'High' : 'Minimal') : 'Minimal', 
      progress: (voiceProfile?.emojiFrequency ?? 0.2) * 100 
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-brand-charcoal">Train Your Brand Voice</h1>
        <p className="text-text-secondary">
          Paste 3-5 of your best LinkedIn posts. Our experts will learn your unique style, tone, and storytelling patterns.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-error/5 border border-error/20 flex gap-3 text-error text-sm animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {samples.map((sample: string, i: number) => (
            <Card key={i} className="relative group p-0 overflow-hidden border-surface-3 bg-white/60 shadow-studio">
              <div className="flex items-center justify-between p-4 border-b border-surface-3 bg-surface-1/30">
                <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Sample Post {i + 1}</span>
                <button 
                  onClick={() => removeSample(i)}
                  className="text-text-tertiary hover:text-error transition-colors p-1"
                  disabled={samples.length <= 1}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                value={sample}
                onChange={(e) => updateSample(i, e.target.value)}
                placeholder="Paste your post content here..."
                className="w-full min-h-[160px] p-6 bg-transparent text-sm text-text-primary placeholder:text-text-disabled focus:outline-none resize-none leading-relaxed"
                disabled={isTraining}
              />
            </Card>
          ))}
          
          <Button 
            variant="outline" 
            className="w-full border-dashed py-8 border-surface-3 hover:border-brand-primary/50 text-text-secondary" 
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={addSample}
            disabled={samples.length >= 5 || isTraining}
          >
            Add Another Sample
          </Button>

          <Button 
            className="w-full h-14 text-lg font-bold shadow-studio" 
            isLoading={isTraining}
            onClick={trainVoice}
            disabled={isTraining}
            rightIcon={<Sparkles className="h-5 w-5" />}
          >
            {isTraining ? 'Analyzing Your Voice...' : 'Analyze My Brand Voice'}
          </Button>
        </div>

        {/* Profile / Preview Section */}
        <div className="space-y-6">
          <Card className="sticky top-8 border-brand-primary/20 bg-brand-primary/5 shadow-studio">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-brand-primary" />
                <h2 className="text-lg font-display font-black text-brand-charcoal">Your Voice Profile</h2>
              </div>

              {/* Aesthetic Sliders */}
              <div className="space-y-5">
                {profileMarkers.map((marker, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-text-tertiary">{marker.label}</span>
                      <span className="text-brand-primary">{marker.value}</span>
                    </div>
                    <div className="h-2 w-full bg-surface-3 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-linear-to-r from-brand-primary to-brand-teal transition-all duration-1000 ease-out" 
                        style={{ width: `${marker.progress}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-surface-3 space-y-4">
                <h3 className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">Detected Patterns</h3>
                <div className="flex flex-wrap gap-2">
                  {voiceProfile?.signaturePatterns?.length ? (
                    voiceProfile.signaturePatterns.map((p: string, i: number) => (
                      <Badge key={i} variant="secondary" className="bg-white border-surface-3 text-text-secondary font-bold uppercase text-[9px] tracking-wider py-1 px-3 shadow-xs">
                        {p}
                      </Badge>
                    ))
                  ) : (
                    <>
                      <Badge variant="secondary" className="opacity-40 select-none">Sample Pattern 1</Badge>
                      <Badge variant="secondary" className="opacity-40 select-none">Sample Pattern 2</Badge>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-brand-primary/10 p-4 border border-brand-primary/20 flex gap-3">
                <Info className="h-5 w-5 text-brand-primary shrink-0" />
                <p className="text-[11px] text-text-secondary leading-normal font-medium">
                  Our agents will use these patterns to ensure your generated posts sound authentically like you.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Sparkles, Wand2, Trash2, Plus, Info } from 'lucide-react';
import { useState } from 'react';

/**
 * Voice Training Center page.
 * Allows users to paste professional writing samples to train the AI persona.
 * Displays the current linguistic profile.
 */
export default function VoiceTrainingPage() {
  const [samples, setSamples] = useState(['', '', '']);
  const [isTraining, setIsTraining] = useState(false);

  const handleUpdate = (idx: number, val: string) => {
    const newSamples = [...samples];
    newSamples[idx] = val;
    setSamples(newSamples);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-white">Train Your Brand Voice</h1>
        <p className="text-gray-400">
          Paste 3-5 of your best LinkedIn posts. Our experts will learn your unique style, tone, and storytelling patterns.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          {samples.map((sample, i) => (
            <Card key={i} className="relative group p-0 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Sample Post {i + 1}</span>
                <button className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                value={sample}
                onChange={(e) => handleUpdate(i, e.target.value)}
                placeholder="Paste your post content here..."
                className="w-full min-h-[160px] p-6 bg-transparent text-sm text-gray-200 placeholder:text-gray-700 focus:outline-none resize-none"
              />
            </Card>
          ))}
          
          <Button variant="outline" className="w-full border-dashed py-8" leftIcon={<Plus className="h-4 w-4" />}>
            Add Another Sample
          </Button>

          <Button 
            className="w-full h-14" 
            isLoading={isTraining}
            onClick={() => setIsTraining(true)}
            rightIcon={<Sparkles className="h-5 w-5" />}
          >
            {isTraining ? 'Analyzing Your Voice...' : 'Analyze My Brand Voice'}
          </Button>
        </div>

        {/* Profile / Preview Section */}
        <div className="space-y-6">
          <Card className="sticky top-8 border-indigo-500/20 bg-indigo-500/5">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-semibold text-white">Your Voice Profile</h2>
              </div>

              {/* Aesthetic Sliders Placeholder */}
              <div className="space-y-4">
                {[
                  { label: 'Tone', value: '70% Casual', progress: 70 },
                  { label: 'Complexity', value: 'Accessible', progress: 40 },
                  { label: 'Storytelling', value: 'Personal', progress: 85 },
                  { label: 'Emoji Usage', value: 'Minimal', progress: 20 },
                ].map((marker, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                      <span className="text-gray-500">{marker.label}</span>
                      <span className="text-indigo-400">{marker.value}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-linear-to-r from-indigo-500 to-purple-500" 
                        style={{ width: `${marker.progress}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/5 space-y-3">
                <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Detected Patterns</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Starts with questions</Badge>
                  <Badge variant="secondary">Uses analogies</Badge>
                  <Badge variant="secondary">Short paragraphs</Badge>
                </div>
              </div>

              <div className="rounded-xl bg-indigo-500/10 p-4 border border-indigo-500/20 flex gap-3">
                <Info className="h-5 w-5 text-indigo-400 shrink-0" />
                <p className="text-[11px] text-gray-400 leading-normal">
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

'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Search, Filter, Trash2, ExternalLink, Calendar, MessageSquare, MoreVertical } from 'lucide-react';
import { useState } from 'react';

/**
 * Post Library page for managing previous generations.
 * Features search, filtering, and a grid view of post cards.
 */
export default function PostLibraryPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-white">Post Library</h1>
          <p className="text-gray-400">Review and manage your previously generated Linked posts.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search by topic..."
              className="h-10 w-64 rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" leftIcon={<Filter className="h-4 w-4" />}>
            Filter
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((_, i) => (
          <Card key={i} padding="none" className="group overflow-hidden hover:border-indigo-500/30 transition-all">
            <div className="flex flex-col h-full">
              {/* Card Header */}
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <Badge variant="success">4/4 Approved</Badge>
                <button className="text-gray-500 hover:text-white transition-colors">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>

              {/* Snippet */}
              <div className="p-5 flex-1 line-clamp-4 text-sm text-gray-300 leading-relaxed font-sans">
                I failed my first startup. Here&apos;s what I learned. Two years ago, I shut down a company I&apos;d poured everything into. 18-hour days. Savings gone. Dreams crushed. But that failure taught me more than any success ever could...
              </div>

              {/* Footer */}
              <div className="p-4 bg-white/5 border-t border-white/5 flex items-center justify-between mt-auto">
                <div className="flex items-center gap-3 text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Feb 14
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" /> 87 Score
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-indigo-400">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

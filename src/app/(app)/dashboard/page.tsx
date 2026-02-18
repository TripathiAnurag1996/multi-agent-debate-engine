import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Sparkles, ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  return (
    <div className="dashboard-container space-y-12 pb-16">
      {/* Welcome Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-h1">
          Good evening, <span className="text-brand-gold">Creative</span>
        </h1>
        <p className="text-text-secondary text-sm">
          Your experts are ready to audit your next post.
        </p>
      </div>

      {/* Momentum Indicator & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Momentum Indicator (Hero Stat) */}
        <Card className="lg:col-span-2 p-8 border-brand-gold/20 bg-brand-gold/3 shadow-glow-gold/5 flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-brand-gold animate-pulse" />
              <span className="text-meta text-brand-gold">Intelligence Momentum</span>
            </div>
            <div className="flex flex-col">
              <span className="text-4xl font-display font-black text-text-primary tracking-tighter">84.2</span>
              <span className="text-xs font-bold text-text-tertiary uppercase tracking-widest mt-1">Global Precision Index</span>
            </div>
          </div>
          <div className="mt-8 h-1 w-full bg-surface-3 rounded-full overflow-hidden">
            <div className="h-full bg-brand-gold w-[84%] animate-page-enter" />
          </div>
          <Sparkles className="absolute -right-4 -bottom-4 h-32 w-32 text-brand-gold/5 rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
        </Card>

        {/* Regular Stats */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-6">
          {[
            { label: 'Avg Consensus', value: '92%', icon: Users, color: 'text-brand-teal' },
            { label: 'Credits Left', value: '05', icon: Sparkles, color: 'text-brand-gold' },
          ].map((stat, i) => (
            <Card key={i} className="p-6 flex flex-col gap-4 border-surface-3 shadow-studio hover:border-brand-gold/30 transition-all">
              <div className={cn("h-10 w-10 flex items-center justify-center rounded-xl bg-base-snow shadow-inner", stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-display font-black text-text-primary">{stat.value}</span>
                <span className="text-meta">{stat.label}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Main Action Call */}
      <Card className="relative overflow-hidden p-12 border-surface-3 bg-white/60 shadow-studio">
        <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <h2 className="text-h2">Draft your next authority-building post.</h2>
            <p className="text-text-secondary max-w-md">
              Deploy our agent ensemble to refine your logic and maximize attention.
            </p>
          </div>
          <Link href="/generate">
            <Button size="lg" className="h-16 px-10 text-lg font-bold shadow-xl shadow-brand-gold/10" rightIcon={<ArrowRight className="h-5 w-5" />}>
              Start New Debate
            </Button>
          </Link>
        </div>
        {/* Grounding Floor Reflection */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-brand-gold/20 to-transparent" />
      </Card>

      {/* Recent Activity */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-h2 text-lg">Recent Intelligence Sessions</h3>
          <Button variant="ghost" size="sm" className="text-meta">View Archive</Button>
        </div>
        <Card padding="none" className="overflow-hidden border-surface-3 bg-white/40 backdrop-blur-3xl shadow-studio">
          <div className="flex flex-col divide-y divide-surface-3">
            {[
              { title: "Neuroscience of Product-Market Fit...", time: "2 hours ago", score: 94 },
              { title: "The Hidden Cost of Tech Debt...", time: "5 hours ago", score: 88 },
              { title: "Leadership in the age of AI...", time: "1 day ago", score: 92 },
            ].map((session, i) => (
              <div key={i} className="flex items-center justify-between p-6 hover:bg-base-snow transition-all group">
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 rounded-2xl bg-base-snow flex items-center justify-center border border-surface-3 group-hover:border-brand-gold/30 transition-all shadow-inner">
                    <Sparkles className="h-6 w-6 text-text-tertiary" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-text-primary">{session.title}</h4>
                    <div className="flex items-center gap-3">
                      <span className="text-meta opacity-60">{session.time}</span>
                      <div className="h-px w-3 bg-surface-3" />
                      <span className="text-meta text-brand-teal font-medium">Score: {session.score}%</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="h-9 px-5 opacity-0 group-hover:opacity-100 transition-all">View Result</Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

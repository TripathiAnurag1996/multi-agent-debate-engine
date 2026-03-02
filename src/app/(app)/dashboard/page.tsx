import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from "next/link";


export default function DashboardPage() {
  return (
    <div className="dashboard-container space-y-12 pb-16">
      {/* Welcome Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-h1">
          Good evening, <span className="text-brand-primary">Creative</span>
        </h1>
        <p className="text-text-secondary text-sm">
          Your experts are ready to audit your next post.
        </p>
      </div>

      {/* Looped Dashboard Video Explainer */}
      <div className="w-full aspect-video min-h-[320px] md:min-h-[380px] rounded-2xl overflow-hidden bg-black shadow-studio flex items-center justify-center my-8">
        <video
          className="w-full h-full object-contain"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
        >
          <source src="/dashboard video.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Main Action Call */}
      <Card className="relative overflow-hidden p-12 border-surface-3 bg-white/60 shadow-studio">
        <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <h2 className="text-h2">
              Draft your next authority-building post.
            </h2>
            <p className="text-text-secondary max-w-md">
              Deploy our agent ensemble to refine your logic and maximize
              attention.
            </p>
          </div>
          <Link href="/generate">
            <Button
              size="lg"
              className="h-16 px-10 text-lg font-bold shadow-xl shadow-brand-primary/10"
              rightIcon={<ArrowRight className="h-5 w-5" />}
            >
              Start New Debate
            </Button>
          </Link>
        </div>
        {/* Grounding Floor Reflection */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-brand-primary/20 to-transparent" />
      </Card>

      {/* Recent Activity */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-h2 text-lg">Recent Intelligence Sessions</h3>
          <Button variant="ghost" size="sm" className="text-meta">
            View Archive
          </Button>
        </div>
        <Card
          padding="none"
          className="overflow-hidden border-surface-3 bg-white/40 backdrop-blur-3xl shadow-studio"
        >
          <div className="flex flex-col divide-y divide-surface-3">
            {[
              {
                title: "Neuroscience of Product-Market Fit...",
                time: "2 hours ago",
                score: 94,
              },
              {
                title: "The Hidden Cost of Tech Debt...",
                time: "5 hours ago",
                score: 88,
              },
              {
                title: "Leadership in the age of AI...",
                time: "1 day ago",
                score: 92,
              },
            ].map((session, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-6 hover:bg-base-snow transition-all group"
              >
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 rounded-2xl bg-base-snow flex items-center justify-center border border-surface-3 group-hover:border-brand-primary/30 transition-all shadow-inner">
                    <Sparkles className="h-6 w-6 text-text-tertiary" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-text-primary">
                      {session.title}
                    </h4>
                    <div className="flex items-center gap-3">
                      <span className="text-meta opacity-60">
                        {session.time}
                      </span>
                      <div className="h-px w-3 bg-surface-3" />
                      <span className="text-meta text-brand-teal font-medium">
                        Score: {session.score}%
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 px-5 opacity-0 group-hover:opacity-100 transition-all"
                >
                  View Result
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

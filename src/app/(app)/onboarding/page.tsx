'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Check, ArrowRight, Sparkles, User, Target, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';
import Link from 'next/link';

const steps = [
  { title: 'Welcome', icon: Sparkles, description: 'Let&apos;s set up your LinkedIn engine.' },
  { title: 'Your Role', icon: User, description: 'Tell us a bit about your professional focus.' },
  { title: 'Brand Voice', icon: Wand2, description: 'Train the agents on how you speak.' },
  { title: 'First Post', icon: Target, description: 'Create your first high-impact draft.' },
];

/**
 * Onboarding Wizard for new users.
 * 5-step flow to collect user data and train the initial voice profile.
 */
export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <Card className="w-full max-w-2xl border-indigo-500/20 bg-indigo-500/5 overflow-hidden">
        {/* Step Indicator */}
        <div className="flex border-b border-white/5 bg-white/5">
          {steps.map((step, i) => (
            <div 
              key={i} 
              className={cn(
                "flex-1 flex flex-col items-center gap-2 py-4 border-b-2 transition-all",
                i === currentStep ? "border-indigo-500 bg-indigo-500/10" : "border-transparent text-gray-600"
              )}
            >
              <step.icon className={cn("h-4 w-4", i === currentStep ? "text-indigo-400" : "")} />
              <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:block">{step.title}</span>
            </div>
          ))}
        </div>

        <div className="p-10 space-y-8">
          {/* Content area based on step */}
          <div className="space-y-2 text-center animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h1 className="text-3xl font-bold text-white">{steps[currentStep].title}</h1>
            <p className="text-gray-400">{steps[currentStep].description}</p>
          </div>

          <div className="min-h-[200px]">
            {currentStep === 0 && (
              <div className="space-y-6 text-center">
                <div className="mx-auto h-24 w-24 flex items-center justify-center">
                  <img src="/consensus-logo.png" alt="Consensus" className="h-full w-full object-contain" />
                </div>
                <p className="text-gray-300 leading-relaxed max-w-md mx-auto">
                  Consensus uses a multi-agent debate protocol to ensure your LinkedIn posts are perfect. No more blank screens, no more engagement anxiety.
                </p>
              </div>
            )}

            {currentStep === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {['Founder / CEO', 'Marketing Lead', 'Consultant', 'Content Creator'].map((role) => (
                  <button 
                    key={role}
                    className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/5 text-gray-300 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-left"
                    onClick={nextStep}
                  >
                    <span className="font-medium">{role}</span>
                    <Check className="h-4 w-4 text-transparent group-hover:text-indigo-400" />
                  </button>
                ))}
              </div>
            )}

            {/* In a real app, steps 2 and 3 would contain the forms/logic implemented in other pages */}
            {(currentStep === 2 || currentStep === 3) && (
              <div className="flex flex-col items-center justify-center gap-4 py-8">
                <Spinner size="lg" />
                <p className="text-sm text-gray-500">Preparing your personalized experience...</p>
                <Button onClick={nextStep} variant="outline">Skip for now</Button>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center pt-8 border-t border-white/5">
            <button 
              onClick={() => setCurrentStep((p) => Math.max(0, p - 1))}
              className="text-sm font-medium text-gray-500 hover:text-white transition-colors"
              disabled={currentStep === 0}
            >
              Previous
            </button>
            {currentStep < steps.length - 1 ? (
              <Button onClick={nextStep} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Continue
              </Button>
            ) : (
              <Link href="/dashboard">
                <Button variant="primary" rightIcon={<Check className="h-4 w-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

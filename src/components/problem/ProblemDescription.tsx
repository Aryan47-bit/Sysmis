'use client';

import React, { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Lightbulb,
  PlayCircle,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { SystemDesignProblem } from '@/lib/grading/types';
import { getBeginnerGuide } from '@/data/beginnerGuides';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { GlossaryText } from '@/components/ui/GlossaryText';
import { cn, getDifficultyBadgeClasses } from '@/lib/utils';

interface ProblemDescriptionProps {
  problem: SystemDesignProblem;
  onJumpToVisual: () => void;
}

export function ProblemDescription({ problem, onJumpToVisual }: ProblemDescriptionProps) {
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  const [openHintIdx, setOpenHintIdx] = useState<number | null>(isBeginner ? null : 0);
  const [showMath, setShowMath] = useState(!isBeginner);

  const guide = getBeginnerGuide(problem);

  return (
    <div className="space-y-5 p-6">
      {/* Header */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              getDifficultyBadgeClasses(problem.difficulty)
            )}
          >
            {problem.difficulty}
          </span>
          {problem.category.map((cat) => (
            <span
              key={cat}
              className="rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300"
            >
              {cat}
            </span>
          ))}
        </div>

        <h1 className="text-xl font-bold tracking-tight text-white">
          {problem.order}. {problem.title}
        </h1>

        {/* Beginner Analogy Hero Card */}
        {isBeginner && (
          <div className="mt-4 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <span>{guide.analogyTitle}</span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-amber-50/95">
              {guide.analogy}
            </p>
            <p className="mt-2.5 border-t border-amber-500/20 pt-2 text-xs font-medium text-amber-200/90">
              <strong>In one line:</strong> {guide.tldr}
            </p>
          </div>
        )}

        <p className="mt-3 text-[14px] leading-relaxed text-slate-300">
          <GlossaryText text={problem.summary} enableTooltips={isBeginner} />
        </p>

        {/* Scale Metrics Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-[#151923] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
              <Users className="h-3 w-3 text-indigo-400" />
              {isBeginner ? 'Daily Users' : 'DAU'}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-100">
              {problem.scaleMetrics.dau}
            </div>
          </div>
          <div className="rounded-xl bg-[#151923] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              {isBeginner ? 'Reads / sec' : 'Read QPS'}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-100">
              {problem.scaleMetrics.readQps}
            </div>
          </div>
          <div className="rounded-xl bg-[#151923] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
              <TrendingUp className="h-3 w-3 text-amber-400" />
              {isBeginner ? 'Saves / sec' : 'Write QPS'}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-100">
              {problem.scaleMetrics.writeQps}
            </div>
          </div>
          <div className="rounded-xl bg-[#151923] px-3 py-2.5">
            <div className="flex items-center gap-1 text-[10.5px] text-slate-400">
              <Clock className="h-3 w-3 text-rose-400" />
              {isBeginner ? 'Target Speed' : 'SLA'}
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-100">
              {problem.scaleMetrics.latencySla}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Simulation CTA */}
      <button
        type="button"
        onClick={onJumpToVisual}
        className="flex w-full items-center justify-between rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/15"
      >
        <div className="flex items-center gap-3">
          <PlayCircle className="h-5 w-5 shrink-0 text-indigo-400" />
          <div>
            <div className="text-[13px] font-semibold text-indigo-100">
              Watch the Animated Explanation First
            </div>
            <div className="text-[11.5px] text-indigo-300/80">
              4-step visual showing why simple setups break & how to fix them
            </div>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-indigo-400" />
      </button>

      {/* Beginner Friendly Tip */}
      {isBeginner && (
        <p className="text-[11.5px] text-slate-400">
          💡 Tip: Hover any{' '}
          <span className="border-b border-dotted border-indigo-400/60 text-indigo-200">
            dotted word
          </span>{' '}
          below for a quick plain-English definition.
        </p>
      )}

      {/* Functional Requirements */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          {isBeginner ? 'What the App Needs to Do' : 'Functional Requirements'}
        </h2>
        <ul className="space-y-2.5 rounded-2xl bg-[#141822] p-4">
          {problem.functionalRequirements.map((req, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span>
                <GlossaryText text={req} enableTooltips={isBeginner} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Non-Functional Requirements */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
          {isBeginner ? 'Goals for Speed & Safety' : 'Non-Functional Requirements & SLAs'}
        </h2>
        <ul className="space-y-2.5 rounded-2xl bg-[#141822] p-4">
          {problem.nonFunctionalRequirements.map((req, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-slate-200">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                <GlossaryText text={req} enableTooltips={isBeginner} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Back-of-the-Envelope Hints (Collapsible wrapper in Beginner Mode) */}
      <section>
        <button
          type="button"
          onClick={() => setShowMath((v) => !v)}
          className="mb-2 flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200"
        >
          <span className="flex items-center gap-1.5">
            <Calculator className="h-3.5 w-3.5 text-amber-400" />
            {isBeginner ? 'Show Rough Math Hints (Optional)' : 'Back-of-the-Envelope Hints'}
          </span>
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showMath && 'rotate-180')} />
        </button>
        {showMath && (
          <div className="space-y-2">
            {problem.envelopeHints.map((hint, idx) => {
              const isOpen = openHintIdx === idx;
              return (
                <div
                  key={hint.title}
                  className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#141822]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenHintIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-slate-200 transition hover:bg-slate-800/50"
                  >
                    <span>{hint.title}</span>
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 text-slate-500 transition-transform',
                        isOpen && 'rotate-180 text-indigo-400'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-slate-300">
                      <GlossaryText text={hint.detail} enableTooltips={isBeginner} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ShieldCheck,
  TrendingUp,
  Users,
  PlayCircle,
} from 'lucide-react';
import type { SystemDesignProblem } from '@/lib/grading/types';
import { cn, getDifficultyBadgeClasses } from '@/lib/utils';

interface ProblemDescriptionProps {
  problem: SystemDesignProblem;
  onJumpToVisual: () => void;
}

export function ProblemDescription({ problem, onJumpToVisual }: ProblemDescriptionProps) {
  const [openHintIdx, setOpenHintIdx] = useState<number | null>(0);

  return (
    <div className="space-y-5 p-5">
      {/* Header */}
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded border px-2 py-0.5 text-[11px] font-semibold',
              getDifficultyBadgeClasses(problem.difficulty)
            )}
          >
            {problem.difficulty}
          </span>
          {problem.category.map((cat) => (
            <span
              key={cat}
              className="rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-400"
            >
              {cat}
            </span>
          ))}
        </div>

        <h1 className="text-xl font-bold tracking-tight text-white">
          {problem.order}. {problem.title}
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-300">
          {problem.summary}
        </p>

        {/* Scale SLA Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-zinc-800/90 bg-[#0D0D11] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
              <Users className="h-3 w-3 text-indigo-400" />
              DAU
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              {problem.scaleMetrics.dau}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/90 bg-[#0D0D11] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              Read QPS
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              {problem.scaleMetrics.readQps}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/90 bg-[#0D0D11] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
              <TrendingUp className="h-3 w-3 text-amber-400" />
              Write QPS
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              {problem.scaleMetrics.writeQps}
            </div>
          </div>
          <div className="rounded-lg border border-zinc-800/90 bg-[#0D0D11] px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
              <Clock className="h-3 w-3 text-rose-400" />
              SLA
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              {problem.scaleMetrics.latencySla}
            </div>
          </div>
        </div>
      </div>

      {/* Callout CTA to Visual Explainer */}
      <button
        onClick={onJumpToVisual}
        className="flex w-full items-center justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-left transition hover:border-indigo-400/55 hover:bg-indigo-500/15"
      >
        <div className="flex items-center gap-2.5">
          <PlayCircle className="h-4.5 w-4.5 shrink-0 text-indigo-400" />
          <div>
            <div className="text-xs font-semibold text-indigo-200">
              Watch Interactive Bottleneck Simulation
            </div>
            <div className="text-[11px] text-indigo-300/75">
              4-step animated diagram comparing naive failure vs. target architecture
            </div>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-indigo-400" />
      </button>

      {/* Functional Requirements */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          Functional Requirements
        </h2>
        <ul className="space-y-2 rounded-xl border border-zinc-800/80 bg-[#0D0D11] p-3.5">
          {problem.functionalRequirements.map((req, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-zinc-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Non-Functional Requirements */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
          Non-Functional Requirements & SLAs
        </h2>
        <ul className="space-y-2 rounded-xl border border-zinc-800/80 bg-[#0D0D11] p-3.5">
          {problem.nonFunctionalRequirements.map((req, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-zinc-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Back-of-the-Envelope Hints Accordion */}
      <section>
        <h2 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          <Calculator className="h-3.5 w-3.5 text-amber-400" />
          Back-of-the-Envelope Hints
        </h2>
        <div className="space-y-2">
          {problem.envelopeHints.map((hint, idx) => {
            const isOpen = openHintIdx === idx;
            return (
              <div
                key={hint.title}
                className="overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0D0D11]"
              >
                <button
                  onClick={() => setOpenHintIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-zinc-200 transition hover:bg-zinc-900/70"
                >
                  <span>{hint.title}</span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-zinc-500 transition-transform',
                      isOpen && 'rotate-180 text-indigo-400'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-zinc-800/70 px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed text-zinc-400">
                    {hint.detail}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Rubric Overview */}
      <section className="rounded-xl border border-zinc-800/80 bg-[#0D0D11] p-3.5">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          What the Deterministic Engine Checks ({problem.deterministicRules.filter((r) => !r.isAntiPattern).length} Rules)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {problem.deterministicRules
            .filter((r) => !r.isAntiPattern)
            .map((rule) => (
              <span
                key={rule.id}
                className="rounded border border-zinc-800 bg-zinc-900/90 px-2 py-0.5 text-[10.5px] text-zinc-400"
              >
                {rule.title} <span className="font-mono text-zinc-500">({rule.weight}pt)</span>
              </span>
            ))}
        </div>
      </section>
    </div>
  );
}

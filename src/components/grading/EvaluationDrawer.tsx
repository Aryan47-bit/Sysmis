'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Lightbulb,
  Sparkles,
  X,
  Clock,
  Info,
} from 'lucide-react';
import type { GradingResult } from '@/lib/grading/types';
import { cn, getScoreColorClass, getScoreStrokeColor } from '@/lib/utils';
import { RubricBreakdown } from './RubricBreakdown';

interface EvaluationDrawerProps {
  open: boolean;
  result: GradingResult | null;
  onClose: () => void;
}

function ScoreGauge({ score }: { score: number }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  const strokeColor = getScoreStrokeColor(score);

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#27272A"
          strokeWidth="7"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-mono text-2xl font-bold leading-none', getScoreColorClass(score))}>
          {score}
        </span>
        <span className="mt-0.5 font-mono text-[9.5px] text-zinc-500">/ 100</span>
      </div>
    </div>
  );
}

export function EvaluationDrawer({ open, result, onClose }: EvaluationDrawerProps) {
  if (!open || !result) return null;

  const isHybrid = result.mode === 'hybrid';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-zinc-800 bg-[#0D0D11] shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-[#111116] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-white">Architecture Evaluation</h2>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium',
                isHybrid
                  ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                  : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
              )}
            >
              {isHybrid ? (
                <Sparkles className="h-3 w-3" />
              ) : (
                <Cpu className="h-3 w-3" />
              )}
              {isHybrid ? 'Hybrid AI + Rules' : 'Deterministic Engine'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Close evaluation drawer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Fallback notice if LLM key was present but failed */}
          {result.fallbackReason && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{result.fallbackReason}</span>
            </div>
          )}

          {/* Hero Score Card */}
          <div className="flex items-center gap-4 rounded-2xl border border-zinc-800/90 bg-[#121217] p-4">
            <ScoreGauge score={result.score} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'text-sm font-bold tracking-tight',
                    getScoreColorClass(result.score)
                  )}
                >
                  {result.tier}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                {result.tierDescription}
              </p>

              {/* Graph Telemetry Chips */}
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-300">
                  {result.graphSummary.nodeCount} nodes
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-300">
                  {result.graphSummary.edgeCount} edges
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-emerald-300">
                  {result.graphSummary.reachableFromClient} reachable
                </span>
                <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-400">
                  {result.graphSummary.scratchpadWordCount}w notes
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-zinc-500">
                  <Clock className="h-2.5 w-2.5" />
                  {result.evaluationMs}ms
                </span>
              </div>
            </div>
          </div>

          {/* Summary sentence */}
          <p className="rounded-xl border border-zinc-800/70 bg-[#111115] px-3.5 py-2.5 text-xs leading-relaxed text-zinc-300">
            {result.summaryFeedback}
          </p>

          {/* #1 Next Step Banner */}
          <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-3.5">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
              <Lightbulb className="h-3.5 w-3.5 text-indigo-400" />
              Next Highest-Impact Action
            </div>
            <p className="text-xs leading-relaxed text-indigo-100/90">
              {result.nextStepSuggestion}
            </p>
          </div>

          {/* Anti-Pattern Alerts */}
          {result.antiPatterns.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Structural & Anti-Pattern Alerts ({result.antiPatterns.length})
              </h3>
              <div className="space-y-2">
                {result.antiPatterns.map((alert) => (
                  <div
                    key={alert.id}
                    className={cn(
                      'rounded-xl border p-3',
                      alert.severity === 'critical'
                        ? 'border-rose-500/45 bg-rose-950/25'
                        : 'border-amber-500/35 bg-amber-950/20'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'text-xs font-semibold',
                          alert.severity === 'critical' ? 'text-rose-200' : 'text-amber-200'
                        )}
                      >
                        {alert.title}
                      </span>
                      {alert.penaltyPoints > 0 && (
                        <span className="shrink-0 rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-300">
                          -{alert.penaltyPoints} pts
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-300/90">
                      {alert.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Optional Hybrid AI Notes */}
          {result.llmNotes && result.llmNotes.length > 0 && (
            <section className="rounded-xl border border-indigo-500/30 bg-[#12121A] p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI Interviewer Trade-Off Notes ({result.provider})
              </h3>
              <ul className="space-y-1.5">
                {result.llmNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                    <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-indigo-400" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Rubric Breakdown */}
          <RubricBreakdown
            passedCriteria={result.passedCriteria}
            missedCriteria={result.missedCriteria}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-800 bg-[#111116] px-5 py-3">
          <div className="font-mono text-[10.5px] text-zinc-500">
            Base: {result.rawEarnedPoints}/{result.totalPossiblePoints} pts
            {result.penaltyPoints > 0 && ` · Penalties: -${result.penaltyPoints}`}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-800 px-4 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700"
          >
            Back to Canvas
          </button>
        </div>
      </aside>
    </div>
  );
}

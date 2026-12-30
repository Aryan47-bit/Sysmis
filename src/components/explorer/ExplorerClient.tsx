'use client';

import React from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Flame, Sparkles, ArrowRight } from 'lucide-react';
import { PROBLEMS } from '@/data/problems';
import {
  computeProgressSummary,
  useWorkspaceStore,
} from '@/lib/store/useWorkspaceStore';
import { TrackCards } from './TrackCards';
import { ProblemTable } from './ProblemTable';

export function ExplorerClient() {
  const submissions = useWorkspaceStore((s) => s.submissions);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const engineStatus = useWorkspaceStore((s) => s.engineStatus);

  const stats = hasHydrated
    ? computeProgressSummary(submissions, PROBLEMS.length)
    : {
        solvedCount: 0,
        attemptedCount: 0,
        totalProblems: PROBLEMS.length,
        averageScore: 0,
        streak: 0,
      };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 lg:px-6">
      {/* Compact Hero Strip */}
      <section className="bg-hero-grid relative mb-6 overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#0D0D11] px-6 py-6">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-48 w-48 rounded-full bg-emerald-500/8 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              <Sparkles className="h-3 w-3" />
              <span>Interactive Architecture Sandbox · Zero-Config Grading</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Master System Design by <span className="text-indigo-400">Building</span>, not memorizing.
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Step through animated bottleneck simulations, wire scalable architectures on a live canvas, and get instant graph-theoretic rubric feedback — powered by{' '}
              <span className="font-mono text-xs text-zinc-300">
                {engineStatus.mode === 'hybrid'
                  ? 'Hybrid AI + Deterministic Rules'
                  : 'Local Deterministic Graph Engine'}
              </span>
              .
            </p>
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-zinc-800 bg-[#121216]/90 px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Solved</span>
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-zinc-100">
                {stats.solvedCount}
                <span className="text-sm font-normal text-zinc-500">
                  /{stats.totalProblems}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#121216]/90 px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                <Award className="h-3.5 w-3.5 text-indigo-400" />
                <span>Avg Score</span>
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-zinc-100">
                {stats.attemptedCount > 0 ? `${stats.averageScore}%` : '—'}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#121216]/90 px-4 py-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span>Streak</span>
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-zinc-100">
                {stats.streak}
                <span className="text-sm font-normal text-zinc-500">d</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Tracks */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Curated Learning Tracks
          </h2>
          <p className="text-xs text-zinc-500">
            Progressive paths from high-throughput fundamentals to strong-consistency distributed systems.
          </p>
        </div>
        <Link
          href="/tracks"
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
        >
          View full curriculum
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mb-8">
        <TrackCards submissions={submissions} hasHydrated={hasHydrated} />
      </div>

      {/* Problem Matrix */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Problem Matrix
          </h2>
          <p className="text-xs text-zinc-500">
            Every challenge includes requirements, 4-step interactive bottleneck visuals, editorial deep dive, and rubric grading.
          </p>
        </div>
      </div>
      <ProblemTable submissions={submissions} hasHydrated={hasHydrated} />
    </div>
  );
}

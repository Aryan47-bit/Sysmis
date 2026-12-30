'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap, MessageSquare, Sparkles } from 'lucide-react';
import { DIFFICULTY_COUNTS, LEARNING_TRACKS, PROBLEMS } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { computeActivityStats } from '@/lib/stats/activityStats';
import { TrackCards } from './TrackCards';
import { ProblemTable } from './ProblemTable';
import { ActivityHeatmap } from './ActivityHeatmap';

export function ExplorerClient() {
  const submissions = useWorkspaceStore((s) => s.submissions);
  const dailyGoal = useWorkspaceStore((s) => s.dailyGoal);
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const stats = useMemo(
    () =>
      computeActivityStats(hasHydrated ? submissions : {}, PROBLEMS, {
        numWeeks: 12,
        dailyGoal,
      }),
    [hasHydrated, submissions, dailyGoal]
  );

  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-16 pt-7 lg:px-6">
      {/* Calm, Welcoming Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-br from-[#131826] via-[#10141F] to-[#0D1017] px-6 py-7 lg:px-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Learn System Design{' '}
              <span className="text-indigo-400">visually</span>.
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-300">
              {isBeginner
                ? `Start from zero with plain-English analogies, interactive animations, and step-by-step hints across ${DIFFICULTY_COUNTS.Total} real-world problems.`
                : `${DIFFICULTY_COUNTS.Total} interactive challenges (${DIFFICULTY_COUNTS.Easy} Easy · ${DIFFICULTY_COUNTS.Medium} Medium · ${DIFFICULTY_COUNTS.Hard} Hard) with instant deterministic graph grading.`}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/what-is-system-design"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
              >
                <GraduationCap className="h-4 w-4" />
                <span>What is System Design?</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-indigo-400/50 hover:bg-slate-800"
              >
                <Sparkles className="h-4 w-4 text-indigo-400" />
                <span>Learn Step-by-Step</span>
              </Link>
              <Link
                href="/problems/url-shortener"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-slate-300 transition hover:text-indigo-300"
              >
                <span>Try #1 URL Shortener</span>
              </Link>
              <Link
                href="/discussions"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-slate-400 transition hover:text-indigo-300"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Common Q&A</span>
              </Link>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-3">
            <Link
              href="/profile"
              className="rounded-2xl bg-[#0D1017]/80 px-4 py-3.5 text-center ring-1 ring-slate-800 transition hover:ring-emerald-500/40"
            >
              <div className="font-mono text-2xl font-bold text-white">
                {stats.solvedCount}
                <span className="text-sm font-normal text-slate-500">
                  /{stats.totalProblems}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-400">Solved</div>
            </Link>

            <Link
              href="/profile"
              className="rounded-2xl bg-[#0D1017]/80 px-4 py-3.5 text-center ring-1 ring-slate-800 transition hover:ring-indigo-500/40"
            >
              <div className="font-mono text-2xl font-bold text-white">
                {stats.attemptedCount > 0 ? `${stats.averageScore}%` : '—'}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-400">Avg Score</div>
            </Link>

            <Link
              href="/profile"
              className="rounded-2xl bg-[#0D1017]/80 px-4 py-3.5 text-center ring-1 ring-slate-800 transition hover:ring-amber-500/40"
            >
              <div className="font-mono text-2xl font-bold text-amber-300">
                {stats.currentStreak}d
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-400">Streak</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Streak & 52-Week Activity Heatmap */}
      <ActivityHeatmap compact numWeeks={52} />

      {/* Problem Matrix (60 Problems) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Problems ({DIFFICULTY_COUNTS.Total})
            </h2>
            <p className="text-xs text-slate-400">
              {DIFFICULTY_COUNTS.Easy} Easy · {DIFFICULTY_COUNTS.Medium} Medium ·{' '}
              {DIFFICULTY_COUNTS.Hard} Hard — each with visual walkthroughs and instant feedback.
            </p>
          </div>
        </div>
        <ProblemTable submissions={submissions} hasHydrated={hasHydrated} />
      </section>

      {/* Learning Tracks */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Curated Tracks ({LEARNING_TRACKS.length})
            </h2>
            <p className="text-xs text-slate-400">
              Structured paths so you always know which problem to practice next.
            </p>
          </div>
          <Link
            href="/tracks"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            All tracks
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <TrackCards submissions={submissions} hasHydrated={hasHydrated} />
      </section>
    </div>
  );
}

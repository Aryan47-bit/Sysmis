'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, GraduationCap } from 'lucide-react';
import { DIFFICULTY_COUNTS, LEARNING_TRACKS, PROBLEMS } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { computeActivityStats } from '@/lib/stats/activityStats';
import { TrackCards } from './TrackCards';
import { ProblemTable } from './ProblemTable';
import { ActivityHeatmap } from './ActivityHeatmap';
import { InteractiveStarter } from '@/components/starter/InteractiveStarter';

export function ExplorerClient() {
  const submissions = useWorkspaceStore((s) => s.submissions);
  const dailyGoal = useWorkspaceStore((s) => s.dailyGoal);
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const skipStarterOnStartup = useWorkspaceStore((s) => s.skipStarterOnStartup);
  const setSkipStarterOnStartup = useWorkspaceStore((s) => s.setSkipStarterOnStartup);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [showFullExplorer, setShowFullExplorer] = useState(false);

  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';
  const shouldSkipStarter = hasHydrated && skipStarterOnStartup;

  const stats = useMemo(
    () =>
      computeActivityStats(hasHydrated ? submissions : {}, PROBLEMS, {
        numWeeks: 12,
        dailyGoal,
      }),
    [hasHydrated, submissions, dailyGoal]
  );

  // Calm, uncluttered default for beginners: show ONLY the playable 6-level starter!
  if (isBeginner && !showFullExplorer && !shouldSkipStarter) {
    return (
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 lg:px-6">
        <InteractiveStarter onBrowseAll={() => setShowFullExplorer(true)} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 pb-16 pt-6 lg:px-6">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            All {DIFFICULTY_COUNTS.Total} Problems
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {DIFFICULTY_COUNTS.Easy} Easy · {DIFFICULTY_COUNTS.Medium} Medium ·{' '}
            {DIFFICULTY_COUNTS.Hard} Hard — {stats.solvedCount} solved ·{' '}
            {stats.currentStreak}d streak
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isBeginner && (
            <button
              type="button"
              onClick={() => {
                setSkipStarterOnStartup(false);
                setShowFullExplorer(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Starter Puzzles
            </button>
          )}
          <Link
            href="/what-is-system-design"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
            5-Slide Story
          </Link>
        </div>
      </div>

      {/* Problem Matrix (60 Problems) */}
      <ProblemTable submissions={submissions} hasHydrated={hasHydrated} />

      {/* Daily Streak & 52-Week Activity Heatmap */}
      <ActivityHeatmap compact numWeeks={52} />

      {/* Learning Tracks */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Learning Tracks ({LEARNING_TRACKS.length})
            </h2>
            <p className="text-xs text-slate-400">
              Grouped paths so you can pick one topic at a time.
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

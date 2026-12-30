'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Flame,
  Minus,
  Plus,
  Target,
  Trophy,
} from 'lucide-react';
import { PROBLEMS, PROBLEMS_BY_SLUG } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import {
  computeActivityStats,
  formatReadableDate,
  type DayActivity,
} from '@/lib/stats/activityStats';
import { cn } from '@/lib/utils';

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#17171D] border-zinc-800/70',
  1: 'bg-emerald-950 border-emerald-800/60',
  2: 'bg-emerald-700/80 border-emerald-600/60',
  3: 'bg-emerald-500 border-emerald-400/70',
  4: 'bg-emerald-300 border-emerald-200/80',
};

interface ActivityHeatmapProps {
  compact?: boolean;
  numWeeks?: number;
}

export function ActivityHeatmap({
  compact = false,
  numWeeks = compact ? 52 : 52,
}: ActivityHeatmapProps) {
  const submissions = useWorkspaceStore((s) => s.submissions);
  const dailyGoal = useWorkspaceStore((s) => s.dailyGoal);
  const setDailyGoal = useWorkspaceStore((s) => s.setDailyGoal);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const stats = useMemo(
    () =>
      computeActivityStats(hasHydrated ? submissions : {}, PROBLEMS, {
        numWeeks,
        dailyGoal,
      }),
    [hasHydrated, submissions, numWeeks, dailyGoal]
  );

  const activeDay = hoveredDay ?? (selectedDayKey ? stats.dayMap[selectedDayKey] ?? null : null);
  const goalPct = Math.min(100, Math.round((stats.todayCount / Math.max(1, dailyGoal)) * 100));
  const goalHit = stats.todayCount >= dailyGoal;

  const cellSizeClass = compact ? 'h-[11px] w-[11px]' : 'h-[13px] w-[13px]';
  const colStepPx = compact ? 14 : 16; // cell + 3px gap

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#101014]">
      {/* Header / Streak Strip */}
      <div className="flex flex-col gap-4 border-b border-zinc-800/80 bg-[#0C0C10] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          {/* Current Streak */}
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl border',
                stats.currentStreak > 0
                  ? stats.streakAtRisk
                    ? 'border-amber-500/45 bg-amber-500/15 text-amber-300 animate-pulse'
                    : 'border-amber-500/35 bg-amber-500/12 text-amber-400'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-500'
              )}
            >
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-xl font-bold text-zinc-100">
                  {stats.currentStreak}
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  day streak
                </span>
              </div>
              <div className="text-[11px] text-zinc-500">
                {stats.streakAtRisk ? (
                  <span className="inline-flex items-center gap-1 text-amber-400">
                    <AlertTriangle className="h-3 w-3" />
                    Submit today to keep it alive
                  </span>
                ) : stats.currentStreak > 0 ? (
                  'Streak secured for today'
                ) : (
                  'Submit once to start a streak'
                )}
              </div>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-zinc-800 sm:block" />

          {/* Longest Streak & Active Days */}
          <div className="flex items-center gap-5 text-xs">
            <div>
              <div className="flex items-center gap-1 text-[10.5px] uppercase tracking-wider text-zinc-500">
                <Trophy className="h-3 w-3 text-indigo-400" />
                Best
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-200">
                {stats.longestStreak}d
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1 text-[10.5px] uppercase tracking-wider text-zinc-500">
                <Calendar className="h-3 w-3 text-emerald-400" />
                Active Days
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-200">
                {stats.totalActiveDays}
              </div>
            </div>

            <div>
              <div className="text-[10.5px] uppercase tracking-wider text-zinc-500">
                Submissions
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-200">
                {stats.totalSubmissions}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Goal Widget + Progress Link */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#141419] px-3 py-2">
            <Target
              className={cn(
                'h-4 w-4 shrink-0',
                goalHit ? 'text-emerald-400' : 'text-indigo-400'
              )}
            />
            <div className="min-w-[105px]">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-medium text-zinc-300">Daily Goal</span>
                <span
                  className={cn(
                    'font-mono font-semibold',
                    goalHit ? 'text-emerald-400' : 'text-zinc-400'
                  )}
                >
                  {stats.todayCount}/{dailyGoal}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-500',
                    goalHit ? 'bg-emerald-400' : 'bg-indigo-500'
                  )}
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-0.5 border-l border-zinc-800 pl-2">
              <button
                type="button"
                onClick={() => setDailyGoal(dailyGoal - 1)}
                disabled={dailyGoal <= 1}
                className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30"
                title="Decrease daily goal"
                aria-label="Decrease daily goal"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setDailyGoal(dailyGoal + 1)}
                disabled={dailyGoal >= 10}
                className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-30"
                title="Increase daily goal"
                aria-label="Increase daily goal"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          {compact && (
            <Link
              href="/profile"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-medium text-indigo-300 transition hover:border-indigo-500/45 hover:bg-indigo-500/10"
            >
              <span>Profile & stats</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Main Body: Difficulty Bars + Rolling 52-Week Heatmap */}
      <div
        className={cn(
          'grid grid-cols-1 gap-5 px-5 py-4',
          compact && 'xl:grid-cols-12 xl:items-center'
        )}
      >
        {/* Difficulty Progress Breakdown */}
        {compact && (
          <div className="grid grid-cols-3 gap-2.5 xl:col-span-3 xl:grid-cols-1 xl:gap-2">
            {(
              [
                { key: 'Easy', color: 'bg-emerald-400', text: 'text-emerald-400' },
                { key: 'Medium', color: 'bg-amber-400', text: 'text-amber-400' },
                { key: 'Hard', color: 'bg-rose-400', text: 'text-rose-400' },
              ] as const
            ).map(({ key, color, text }) => {
              const bucket = stats.byDifficulty[key];
              const pct = bucket.total > 0 ? Math.round((bucket.solved / bucket.total) * 100) : 0;
              return (
                <div
                  key={key}
                  className="rounded-lg border border-zinc-800/80 bg-[#141419] px-3 py-2"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={cn('font-semibold', text)}>{key}</span>
                    <span className="font-mono text-zinc-300">
                      {bucket.solved}
                      <span className="text-zinc-600">/{bucket.total}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500', color)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Rolling 52-Week Heatmap Grid */}
        <div className={cn(compact ? 'xl:col-span-9' : 'w-full', 'min-w-0')}>
          <div className="overflow-x-auto pb-1">
            <div className="inline-block min-w-max">
              {/* Month Labels */}
              <div
                className="relative mb-1.5 ml-7 h-3.5 text-[10px] font-mono text-slate-400"
                style={{ width: stats.weeks.length * colStepPx }}
              >
                {stats.monthLabels.map((m) => (
                  <span
                    key={`${m.label}-${m.colIndex}`}
                    className="absolute top-0"
                    style={{ left: m.colIndex * colStepPx }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              <div className="flex gap-[3px]">
                {/* Weekday labels */}
                <div className="mr-1.5 flex w-5 flex-col justify-between py-[1px] font-mono text-[9px] text-slate-400">
                  <span></span>
                  <span>Mon</span>
                  <span></span>
                  <span>Wed</span>
                  <span></span>
                  <span>Fri</span>
                  <span></span>
                </div>

                {/* Week Columns */}
                {stats.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((day) => {
                      const isSelected = selectedDayKey === day.dateKey;
                      return (
                        <button
                          key={day.dateKey}
                          type="button"
                          disabled={day.isFuture}
                          onMouseEnter={() => !day.isFuture && setHoveredDay(day)}
                          onMouseLeave={() => setHoveredDay(null)}
                          onClick={() =>
                            !day.isFuture &&
                            setSelectedDayKey((prev) =>
                              prev === day.dateKey ? null : day.dateKey
                            )
                          }
                          title={
                            day.isFuture
                              ? undefined
                              : `${formatReadableDate(day.date)}: ${day.count} submission${
                                  day.count === 1 ? '' : 's'
                                }${day.solvedCount > 0 ? ` · ${day.solvedCount} solved` : ''}`
                          }
                          aria-label={`${formatReadableDate(day.date)}: ${day.count} submissions`}
                          className={cn(
                            'rounded-[3px] border transition-transform',
                            cellSizeClass,
                            day.isFuture
                              ? 'border-transparent bg-transparent cursor-default'
                              : cn(
                                  LEVEL_COLORS[day.level],
                                  'hover:scale-125 hover:z-10 hover:border-zinc-200 cursor-pointer'
                                ),
                            day.isToday && 'ring-1 ring-indigo-400 ring-offset-1 ring-offset-[#101014]',
                            isSelected && 'ring-1 ring-white ring-offset-1 ring-offset-[#101014]'
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar: Live Day Readout + Intensity Legend */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="min-h-[18px] text-zinc-400">
              {activeDay ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-medium text-zinc-200">
                    {formatReadableDate(activeDay.date)}
                  </span>
                  <span className="text-zinc-600">·</span>
                  <span>
                    <strong className="font-mono text-emerald-400">
                      {activeDay.count}
                    </strong>{' '}
                    submission{activeDay.count === 1 ? '' : 's'}
                  </span>
                  {activeDay.solvedCount > 0 && (
                    <>
                      <span className="text-zinc-600">·</span>
                      <span className="text-emerald-300">
                        {activeDay.solvedCount} solved (≥80%)
                      </span>
                    </>
                  )}
                  {activeDay.count > 0 && (
                    <>
                      <span className="text-zinc-600">·</span>
                      <span className="font-mono text-zinc-300">
                        peak {activeDay.maxScore}%
                      </span>
                    </>
                  )}
                  {activeDay.problemSlugs.length > 0 && (
                    <span className="hidden text-zinc-500 sm:inline">
                      (
                      {activeDay.problemSlugs
                        .slice(0, 3)
                        .map((sl) => PROBLEMS_BY_SLUG[sl]?.shortTitle ?? sl)
                        .join(', ')}
                      {activeDay.problemSlugs.length > 3 ? '…' : ''})
                    </span>
                  )}
                </div>
              ) : stats.totalSubmissions === 0 ? (
                <span className="text-zinc-500">
                  Submit any architecture today to light up your first green square and start a streak.
                </span>
              ) : (
                <span className="text-zinc-500">
                  Hover or click any square to inspect submissions for that day.
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={cn('h-2.5 w-2.5 rounded-[2px] border', LEVEL_COLORS[lvl])}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

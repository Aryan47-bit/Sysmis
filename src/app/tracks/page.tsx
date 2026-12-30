'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  CircleDot,
  Clock,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { LEARNING_TRACKS, PROBLEMS_BY_SLUG } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn, getDifficultyBadgeClasses, getScoreColorClass } from '@/lib/utils';

export default function TracksPage() {
  const submissions = useWorkspaceStore((s) => s.submissions);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 lg:px-6">
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
          <Sparkles className="h-3 w-3" />
          <span>Structured System Design Curriculum</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Learning Tracks</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Work through six curated paths covering all 60 challenges (15 Easy · 35 Medium · 10 Hard) — from high-throughput foundations to distributed consensus and geospatial routing.
        </p>
      </div>

      <div className="space-y-6">
        {LEARNING_TRACKS.map((track) => {
          const solved = hasHydrated
            ? track.problemSlugs.filter((slug) =>
                (submissions[slug] ?? []).some((s) => s.result.score >= 80)
              ).length
            : 0;
          const total = track.problemSlugs.length;
          const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

          return (
            <section
              key={track.id}
              id={track.id}
              className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#111114]"
            >
              <div
                className={cn(
                  'pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b opacity-55',
                  track.accentGradient
                )}
              />

              <div className="relative z-10 grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
                {/* Track Overview */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <div className="mb-2 flex items-center gap-3 text-xs">
                      <span className="font-mono font-semibold uppercase tracking-wider text-zinc-300">
                        {track.subtitle}
                      </span>
                      <span className="rounded border border-zinc-700/80 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-400">
                        {track.level}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                        <Clock className="h-3 w-3" />
                        {track.estimatedTime}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-white">{track.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {track.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {track.keyConcepts.map((concept) => (
                        <span
                          key={concept}
                          className="rounded-md border border-zinc-800 bg-[#16161B] px-2 py-1 font-mono text-[11px] text-zinc-300"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-mono text-zinc-400">
                        {solved} of {total} completed
                      </span>
                      <span className="font-mono font-semibold text-zinc-200">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct === 100 ? '#10B981' : track.accentHex,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Problems in Track */}
                <div className="flex flex-col gap-3 lg:col-span-7">
                  {track.problemSlugs.map((slug, idx) => {
                    const p = PROBLEMS_BY_SLUG[slug];
                    if (!p) return null;
                    const list = hasHydrated ? submissions[slug] ?? [] : [];
                    const best = list.length > 0 ? Math.max(...list.map((s) => s.result.score)) : null;
                    const isSolved = best !== null && best >= 80;
                    const isAttempted = best !== null && best < 80;

                    return (
                      <div
                        key={slug}
                        className="group flex flex-col gap-3 rounded-xl border border-zinc-800/80 bg-[#0C0C10] p-4 transition-colors hover:border-indigo-500/40 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 shrink-0">
                            {isSolved ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                            ) : isAttempted ? (
                              <CircleDot className="h-4.5 w-4.5 text-amber-400" />
                            ) : (
                              <Circle className="h-4.5 w-4.5 text-zinc-700" />
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] text-zinc-500">
                                0{idx + 1}
                              </span>
                              <Link
                                href={`/problems/${p.slug}`}
                                className="text-sm font-semibold text-zinc-100 hover:text-indigo-300"
                              >
                                {p.title}
                              </Link>
                              <span
                                className={cn(
                                  'rounded border px-1.5 py-0.5 text-[10px] font-medium',
                                  getDifficultyBadgeClasses(p.difficulty)
                                )}
                              >
                                {p.difficulty}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-400 line-clamp-1">
                              {p.summary}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px]">
                              <span className="font-mono text-zinc-500">
                                {p.scaleMetrics.readQps} · {p.scaleMetrics.latencySla}
                              </span>
                              <Link
                                href={`/problems/${p.slug}?tab=visual`}
                                className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300"
                              >
                                <PlayCircle className="h-3 w-3" />
                                Visual Explainer
                              </Link>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                          {best !== null && (
                            <span
                              className={cn(
                                'font-mono text-xs font-semibold',
                                getScoreColorClass(best)
                              )}
                            >
                              {best}%
                            </span>
                          )}
                          <Link
                            href={`/problems/${p.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-indigo-500/60 hover:bg-indigo-600"
                          >
                            {isSolved ? 'Revisit' : 'Practice'}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

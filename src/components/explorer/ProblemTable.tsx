'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  CircleDot,
  PlayCircle,
  Search,
  X,
} from 'lucide-react';
import { ALL_CATEGORIES, PROBLEMS } from '@/data/problems';
import type { SubmissionRecord } from '@/lib/grading/types';
import { cn, getDifficultyBadgeClasses, getScoreColorClass } from '@/lib/utils';

interface ProblemTableProps {
  submissions: Record<string, SubmissionRecord[]>;
  hasHydrated: boolean;
}

type DifficultyFilter = 'All' | 'Easy' | 'Medium' | 'Hard';

export function ProblemTable({ submissions, hasHydrated }: ProblemTableProps) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const quickCategories = useMemo(
    () => ['All', ...ALL_CATEGORIES.slice(0, 7)],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (selectedCategory !== 'All' && !p.category.includes(selectedCategory)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [search, difficulty, selectedCategory]);

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-800/90 bg-[#111114]">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-zinc-800/80 bg-[#0E0E12] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems, tags, patterns..."
            className="w-full rounded-lg border border-zinc-800 bg-[#16161B] py-1.5 pl-8 pr-8 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-500/60 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map((diff) => {
            const active = difficulty === diff;
            return (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  active
                    ? diff === 'Easy'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : diff === 'Medium'
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : diff === 'Hard'
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                      : 'border-indigo-500/45 bg-indigo-500/15 text-indigo-300'
                    : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                )}
              >
                {diff}
              </button>
            );
          })}

          <div className="mx-1 hidden h-4 w-px bg-zinc-800 sm:block" />

          {quickCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
                selectedCategory === cat
                  ? 'border-zinc-600 bg-zinc-800 text-zinc-100'
                  : 'border-transparent bg-transparent text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-zinc-800/80 bg-[#0C0C10] text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <th className="w-14 px-4 py-2.5 text-center">Status</th>
              <th className="px-4 py-2.5">Title</th>
              <th className="w-32 px-4 py-2.5">Visual Guide</th>
              <th className="px-4 py-2.5">Category</th>
              <th className="w-24 px-4 py-2.5">Difficulty</th>
              <th className="w-32 px-4 py-2.5">Target Scale</th>
              <th className="w-28 px-4 py-2.5 text-right">Best Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-zinc-500">
                  No problems match your filters.{' '}
                  <button
                    onClick={() => {
                      setSearch('');
                      setDifficulty('All');
                      setSelectedCategory('All');
                    }}
                    className="text-indigo-400 hover:underline"
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            ) : (
              filtered.map((problem) => {
                const list = hasHydrated ? submissions[problem.slug] ?? [] : [];
                const bestScore =
                  list.length > 0 ? Math.max(...list.map((s) => s.result.score)) : null;
                const isSolved = bestScore !== null && bestScore >= 80;
                const isAttempted = bestScore !== null && bestScore < 80;

                return (
                  <tr
                    key={problem.id}
                    className="group transition-colors hover:bg-[#16161C]"
                  >
                    <td className="px-4 py-3.5 text-center">
                      {isSolved ? (
                        <span title="Solved (≥80%)">
                          <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-400" />
                        </span>
                      ) : isAttempted ? (
                        <span title={`Attempted (Best: ${bestScore}%)`}>
                          <CircleDot className="mx-auto h-4 w-4 text-amber-400" />
                        </span>
                      ) : (
                        <span title="Todo">
                          <Circle className="mx-auto h-4 w-4 text-zinc-700" />
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <Link
                        href={`/problems/${problem.slug}`}
                        className="flex flex-col gap-0.5"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-zinc-500">
                            {problem.order}.
                          </span>
                          <span className="text-[13.5px] font-medium text-zinc-100 transition-colors group-hover:text-indigo-300">
                            {problem.title}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-400 group-hover:opacity-100" />
                        </div>
                        <p className="line-clamp-1 max-w-md text-[11.5px] text-zinc-500">
                          {problem.summary}
                        </p>
                      </Link>
                    </td>

                    <td className="px-4 py-3.5">
                      <Link
                        href={`/problems/${problem.slug}?tab=visual`}
                        className="inline-flex items-center gap-1 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10.5px] font-medium text-indigo-300 transition hover:border-indigo-400/50 hover:bg-indigo-500/20"
                      >
                        <PlayCircle className="h-3 w-3" />
                        <span>4-Step Sim</span>
                      </Link>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {problem.category.map((cat) => (
                          <span
                            key={cat}
                            className="rounded border border-zinc-800 bg-zinc-900/90 px-1.5 py-0.5 text-[10.5px] text-zinc-400"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          'inline-flex rounded border px-2 py-0.5 text-[11px] font-medium',
                          getDifficultyBadgeClasses(problem.difficulty)
                        )}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs text-zinc-300">
                      {problem.scaleMetrics.targetScale}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      {bestScore !== null ? (
                        <Link
                          href={`/problems/${problem.slug}`}
                          className={cn(
                            'font-mono text-xs font-semibold',
                            getScoreColorClass(bestScore)
                          )}
                        >
                          {bestScore}%
                        </Link>
                      ) : (
                        <Link
                          href={`/problems/${problem.slug}`}
                          className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-indigo-200"
                        >
                          Solve
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

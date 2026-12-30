'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  PlayCircle,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  DIFFICULTY_COUNTS,
  LEARNING_TRACKS,
  PROBLEMS,
} from '@/data/problems';
import { getBeginnerGuide } from '@/data/beginnerGuides';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import type { SubmissionRecord, TrackId } from '@/lib/grading/types';
import { cn, getDifficultyBadgeClasses, getScoreColorClass } from '@/lib/utils';

interface ProblemTableProps {
  submissions: Record<string, SubmissionRecord[]>;
  hasHydrated: boolean;
}

type DifficultyFilter = 'All' | 'Easy' | 'Medium' | 'Hard';
type StatusFilter = 'All' | 'Solved' | 'Attempted' | 'Todo';

const PAGE_SIZE = 20;

export function ProblemTable({ submissions, hasHydrated }: ProblemTableProps) {
  const router = useRouter();
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [trackFilter, setTrackFilter] = useState<'All' | TrackId>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (trackFilter !== 'All' && p.track !== trackFilter) return false;
      if (selectedCategory !== 'All' && !p.category.includes(selectedCategory)) return false;

      if (statusFilter !== 'All') {
        const list = hasHydrated ? submissions[p.slug] ?? [] : [];
        const best = list.length > 0 ? Math.max(...list.map((s) => s.result.score)) : null;
        if (statusFilter === 'Solved' && !(best !== null && best >= 80)) return false;
        if (statusFilter === 'Attempted' && !(best !== null && best < 80)) return false;
        if (statusFilter === 'Todo' && best !== null) return false;
      }

      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.some((c) => c.toLowerCase().includes(q)) ||
        String(p.order) === q
      );
    });
  }, [search, difficulty, statusFilter, trackFilter, selectedCategory, submissions, hasHydrated]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setPage(1);
  }, [search, difficulty, statusFilter, trackFilter, selectedCategory, showAll]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleRows = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handlePickRandom = () => {
    const pool = filtered.length > 0 ? filtered : PROBLEMS;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    if (choice) {
      router.push(`/problems/${choice.slug}`);
    }
  };

  const resetAllFilters = () => {
    setSearch('');
    setDifficulty('All');
    setStatusFilter('All');
    setTrackFilter('All');
    setSelectedCategory('All');
  };

  const hasActiveFilters =
    search !== '' ||
    difficulty !== 'All' ||
    statusFilter !== 'All' ||
    trackFilter !== 'All' ||
    selectedCategory !== 'All';

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-800/90 bg-[#111114]">
      {/* Filter Toolbar */}
      <div className="space-y-2.5 border-b border-zinc-800/80 bg-[#0E0E12] p-3.5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              id="problem-search"
              name="problem-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 60 problems, tags, or #number..."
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

          {/* Dropdown Filters + Pick Random */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              id="track-filter"
              name="trackFilter"
              aria-label="Filter by track"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as 'All' | TrackId)}
              className="rounded-lg border border-zinc-800 bg-[#16161B] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 focus:border-indigo-500/60 focus:outline-none"
            >
              <option value="All">All Tracks ({LEARNING_TRACKS.length})</option>
              {LEARNING_TRACKS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.problemSlugs.length})
                </option>
              ))}
            </select>

            <select
              id="category-filter"
              name="categoryFilter"
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-[#16161B] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 focus:border-indigo-500/60 focus:outline-none"
            >
              <option value="All">All Categories ({ALL_CATEGORIES.length})</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handlePickRandom}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
              title="Jump to a random matching problem"
            >
              <Shuffle className="h-3 w-3" />
              <span>Pick One</span>
            </button>
          </div>
        </div>

        {/* Difficulty + Status Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'All', count: DIFFICULTY_COUNTS.Total },
                { id: 'Easy', count: DIFFICULTY_COUNTS.Easy },
                { id: 'Medium', count: DIFFICULTY_COUNTS.Medium },
                { id: 'Hard', count: DIFFICULTY_COUNTS.Hard },
              ] as const
            ).map(({ id, count }) => {
              const active = difficulty === id;
              return (
                <button
                  key={id}
                  onClick={() => setDifficulty(id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                    active
                      ? id === 'Easy'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : id === 'Medium'
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : id === 'Hard'
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                        : 'border-indigo-500/45 bg-indigo-500/15 text-indigo-300'
                      : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  )}
                >
                  <span>{id}</span>
                  <span className="font-mono text-[10px] opacity-75">{count}</span>
                </button>
              );
            })}

            <div className="mx-1 hidden h-4 w-px bg-zinc-800 sm:block" />

            {(['All', 'Solved', 'Attempted', 'Todo'] as StatusFilter[]).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
                  statusFilter === st
                    ? 'border-zinc-600 bg-zinc-800 text-zinc-100'
                    : 'border-transparent bg-transparent text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                )}
              >
                {st}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="ml-1 text-[11px] text-indigo-400 hover:text-indigo-300"
              >
                Reset
              </button>
            )}
          </div>

          <div className="font-mono text-[11px] text-zinc-500">
            {filtered.length} matching
          </div>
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
              <th className="w-36 whitespace-nowrap px-4 py-2.5">Target Scale</th>
              <th className="w-28 px-4 py-2.5 text-right">Best Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-zinc-500">
                  No problems match your filters.{' '}
                  <button
                    onClick={resetAllFilters}
                    className="text-indigo-400 hover:underline"
                  >
                    Reset filters
                  </button>
                </td>
              </tr>
            ) : (
              visibleRows.map((problem) => {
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
                    <td className="px-4 py-3 text-center">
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

                    <td className="px-4 py-3">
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
                        <p className="line-clamp-1 max-w-md text-[11.5px] text-zinc-400">
                          {isBeginner ? getBeginnerGuide(problem).tldr : problem.summary}
                        </p>
                      </Link>
                    </td>

                    <td className="px-4 py-3">
                      <Link
                        href={`/problems/${problem.slug}?tab=visual`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10.5px] font-medium text-indigo-300 transition hover:border-indigo-400/50 hover:bg-indigo-500/20"
                      >
                        <PlayCircle className="h-3 w-3" />
                        <span>4-Step Sim</span>
                      </Link>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {problem.category.slice(0, 3).map((cat) => (
                          <span
                            key={cat}
                            className="whitespace-nowrap rounded border border-zinc-800 bg-zinc-900/90 px-1.5 py-0.5 text-[10px] text-zinc-400"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded border px-2 py-0.5 text-[11px] font-medium',
                          getDifficultyBadgeClasses(problem.difficulty)
                        )}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-300">
                      {problem.scaleMetrics.targetScale}
                    </td>

                    <td className="px-4 py-3 text-right">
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

      {/* Pagination Footer */}
      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 bg-[#0C0C10] px-4 py-2.5 text-xs">
          <div className="font-mono text-[11px] text-zinc-500">
            {showAll
              ? `Showing all ${filtered.length} problems`
              : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  filtered.length
                )} of ${filtered.length}`}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="mr-2 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              {showAll ? 'Paginate (20/page)' : `Show all ${filtered.length}`}
            </button>

            {!showAll && (
              <>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={cn(
                      'h-7 min-w-[28px] rounded-md border px-2 font-mono text-[11px] font-semibold transition',
                      n === safePage
                        ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                    )}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-35"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

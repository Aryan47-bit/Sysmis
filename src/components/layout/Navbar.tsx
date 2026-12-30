'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckCircle2, Cpu, Flame, Sparkles, BookOpen, LayoutGrid } from 'lucide-react';
import { PROBLEMS } from '@/data/problems';
import {
  computeProgressSummary,
  useWorkspaceStore,
} from '@/lib/store/useWorkspaceStore';
import type { EngineStatus } from '@/lib/grading/types';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const submissions = useWorkspaceStore((s) => s.submissions);
  const engineStatus = useWorkspaceStore((s) => s.engineStatus);
  const setEngineStatus = useWorkspaceStore((s) => s.setEngineStatus);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  useEffect(() => {
    let active = true;
    fetch('/api/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: EngineStatus | null) => {
        if (active && data && (data.mode === 'deterministic' || data.mode === 'hybrid')) {
          setEngineStatus(data);
        }
      })
      .catch(() => {
        // Stay on deterministic default seamlessly
      });
    return () => {
      active = false;
    };
  }, [setEngineStatus]);

  const progress = hasHydrated
    ? computeProgressSummary(submissions, PROBLEMS.length)
    : { solvedCount: 0, attemptedCount: 0, totalProblems: PROBLEMS.length, averageScore: 0, streak: 0 };

  const isHybrid = engineStatus.mode === 'hybrid';

  const navItems = [
    { href: '/', label: 'Problems', icon: LayoutGrid, active: pathname === '/' || pathname.startsWith('/problems') },
    { href: '/tracks', label: 'Tracks', icon: BookOpen, active: pathname.startsWith('/tracks') },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-zinc-800/90 bg-[#0A0A0D]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full items-center justify-between px-4 lg:px-6">
        {/* Left: Brand + Nav */}
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/35 bg-gradient-to-br from-indigo-500/25 via-indigo-600/15 to-zinc-900 shadow-sm transition group-hover:border-indigo-400/60">
              <svg
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="5.5" cy="12" r="2.3" stroke="#818CF8" strokeWidth="1.8" />
                <circle cx="18.5" cy="6.5" r="2.3" stroke="#10B981" strokeWidth="1.8" />
                <circle cx="18.5" cy="17.5" r="2.3" stroke="#A5B4FC" strokeWidth="1.8" />
                <path d="M7.8 11L16.2 7.5" stroke="#818CF8" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M7.8 13L16.2 16.5" stroke="#6366F1" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tracking-tight text-zinc-100">
                Sysmis
              </span>
              <span className="hidden rounded border border-zinc-800 bg-zinc-900/90 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500 sm:inline-block">
                beta
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    item.active
                      ? 'bg-zinc-800/80 text-zinc-100'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Progress + Streak + Engine Mode Badge */}
        <div className="flex items-center gap-2.5">
          {progress.streak > 0 && (
            <div
              className="hidden items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 sm:flex"
              title="Consecutive days practicing"
            >
              <Flame className="h-3.5 w-3.5" />
              <span className="font-mono">{progress.streak}d</span>
            </div>
          )}

          <div
            className="hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-xs font-medium text-zinc-300 md:flex"
            title="Problems solved with score ≥ 80%"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono">
              {progress.solvedCount}/{progress.totalProblems}
            </span>
            <span className="text-zinc-500">solved</span>
          </div>

          <div
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
              isHybrid
                ? 'border-indigo-500/35 bg-indigo-500/12 text-indigo-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            )}
            title={
              isHybrid
                ? `Hybrid AI (${engineStatus.provider ?? 'LLM'}) + Deterministic Graph Rules`
                : 'Zero-config local Deterministic Graph & Heuristics Engine active'
            }
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                isHybrid ? 'bg-indigo-400' : 'bg-emerald-400'
              )}
            />
            {isHybrid ? (
              <Sparkles className="h-3 w-3 shrink-0" />
            ) : (
              <Cpu className="h-3 w-3 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isHybrid ? 'Hybrid AI + Rules' : 'Deterministic Engine'}
            </span>
            <span className="sm:hidden">
              {isHybrid ? 'Hybrid AI' : 'Rules'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

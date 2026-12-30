'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  BookText,
  Compass,
  Flame,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  User,
} from 'lucide-react';
import { PROBLEMS } from '@/data/problems';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { computeActivityStats } from '@/lib/stats/activityStats';
import type { EngineStatus } from '@/lib/grading/types';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const submissions = useWorkspaceStore((s) => s.submissions);
  const dailyGoal = useWorkspaceStore((s) => s.dailyGoal);
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const setExperienceMode = useWorkspaceStore((s) => s.setExperienceMode);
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

  const progress = useMemo(
    () =>
      computeActivityStats(hasHydrated ? submissions : {}, PROBLEMS, {
        numWeeks: 8,
        dailyGoal,
      }),
    [hasHydrated, submissions, dailyGoal]
  );

  const isHybrid = engineStatus.mode === 'hybrid';
  const mode = hasHydrated ? experienceMode : 'beginner';

  const navItems = [
    {
      href: '/what-is-system-design',
      label: 'What is System Design?',
      icon: BookText,
      active: pathname.startsWith('/what-is-system-design'),
    },
    {
      href: '/',
      label: 'Problems',
      icon: LayoutGrid,
      active: pathname === '/' || pathname.startsWith('/problems'),
    },
    {
      href: '/learn',
      label: 'Learn',
      icon: GraduationCap,
      active: pathname.startsWith('/learn'),
    },
    {
      href: '/tracks',
      label: 'Tracks',
      icon: Compass,
      active: pathname.startsWith('/tracks'),
    },
    {
      href: '/discussions',
      label: 'Common Q&A',
      icon: HelpCircle,
      active: pathname.startsWith('/discussions'),
    },
    {
      href: '/profile',
      label: 'Profile',
      icon: User,
      active: pathname.startsWith('/profile') || pathname.startsWith('/progress'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-slate-800/80 bg-[#0D1017]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1680px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Brand */}
        <div className="flex items-center gap-4 min-w-0">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-400/30 bg-gradient-to-br from-indigo-500/25 via-indigo-500/10 to-slate-900 transition group-hover:border-indigo-400/60">
              <svg
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="5.5" cy="12" r="2.3" stroke="#818CF8" strokeWidth="1.8" />
                <circle cx="18.5" cy="6.5" r="2.3" stroke="#34D399" strokeWidth="1.8" />
                <circle cx="18.5" cy="17.5" r="2.3" stroke="#A5B4FC" strokeWidth="1.8" />
                <path d="M7.8 11L16.2 7.5" stroke="#818CF8" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M7.8 13L16.2 16.5" stroke="#6366F1" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[15.5px] font-semibold tracking-tight text-slate-100">
              Sysmis
            </span>
          </Link>

          {/* Center-Left Primary Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="flex h-14 items-center gap-0.5 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative flex h-full items-center gap-1.5 px-2.5 text-[12.5px] font-medium transition-colors whitespace-nowrap',
                    item.active
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      item.active ? 'text-indigo-400' : 'text-slate-500'
                    )}
                  />
                  <span>{item.label}</span>
                  {item.active && (
                    <span className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-indigo-400" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Mode Switch + Compact Streak + Engine Dot */}
        <div className="flex shrink-0 items-center gap-2.5">
          {/* Beginner / Interview Toggle */}
          <div
            role="group"
            aria-label="Explanation mode"
            className="hidden items-center rounded-full border border-slate-700/80 bg-[#141822] p-0.5 md:flex"
          >
            <button
              type="button"
              onClick={() => setExperienceMode('beginner')}
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                mode === 'beginner'
                  ? 'bg-emerald-500/20 text-emerald-200 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              )}
              title="Plain-English analogies, jargon tooltips, and guided build tips"
            >
              <BookOpen className="h-3 w-3" />
              <span>Beginner</span>
            </button>
            <button
              type="button"
              onClick={() => setExperienceMode('interview')}
              className={cn(
                'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                mode === 'interview'
                  ? 'bg-indigo-500/25 text-indigo-200 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              )}
              title="Full QPS math, p99 SLAs, SQL schemas, and interview trade-offs"
            >
              Interview
            </button>
          </div>

          <Link
            href="/profile"
            className={cn(
              'hidden items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:flex',
              progress.currentStreak > 0
                ? progress.streakAtRisk
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-200 animate-pulse'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:border-amber-400/50'
                : 'border-slate-800 bg-[#141822] text-slate-400 hover:border-slate-700'
            )}
            title={`Current streak: ${progress.currentStreak}d (Best: ${progress.longestStreak}d)`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span className="font-mono">{progress.currentStreak}d</span>
          </Link>

          <div
            className={cn(
              'hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium lg:flex',
              isHybrid
                ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-200'
                : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
            )}
            title={
              isHybrid
                ? 'Hybrid AI + Deterministic Rules Active'
                : 'Zero-config local Deterministic Engine active (no API key needed)'
            }
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                isHybrid ? 'bg-indigo-400' : 'bg-emerald-400'
              )}
            />
            <span>{isHybrid ? 'Hybrid AI + Rules' : 'Deterministic Engine'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

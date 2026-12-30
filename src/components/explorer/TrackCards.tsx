'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Layers } from 'lucide-react';
import { LEARNING_TRACKS, PROBLEMS_BY_SLUG } from '@/data/problems';
import type { SubmissionRecord, TrackId } from '@/lib/grading/types';
import { cn } from '@/lib/utils';

interface TrackCardsProps {
  submissions: Record<string, SubmissionRecord[]>;
  hasHydrated: boolean;
}

function TrackMiniSvg({ trackId }: { trackId: TrackId }) {
  if (trackId === 'foundations') {
    return (
      <svg viewBox="0 0 220 58" className="h-14 w-full" fill="none">
        <rect x="6" y="18" width="42" height="22" rx="5" fill="#16161B" stroke="#3F3F46" />
        <text x="27" y="32" textAnchor="middle" fill="#D4D4D8" fontSize="7" fontFamily="monospace">CLIENT</text>
        <path d="M48 29H74" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="74" y="18" width="42" height="22" rx="5" fill="#10B9811A" stroke="#10B98166" />
        <text x="95" y="32" textAnchor="middle" fill="#6EE7B7" fontSize="7" fontFamily="monospace">LB/GW</text>
        <path d="M116 29H142" stroke="#6366F1" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="142" y="6" width="66" height="19" rx="5" fill="#EF44441A" stroke="#EF444466" />
        <text x="175" y="18" textAnchor="middle" fill="#FCA5A5" fontSize="7" fontFamily="monospace">REDIS CACHE</text>
        <path d="M130 29V42H142" stroke="#3B82F6" strokeWidth="1.3" />
        <path d="M130 29V15H142" stroke="#EF4444" strokeWidth="1.3" />
        <rect x="142" y="33" width="66" height="19" rx="5" fill="#3B82F61A" stroke="#3B82F666" />
        <text x="175" y="45" textAnchor="middle" fill="#93C5FD" fontSize="7" fontFamily="monospace">SHARDED DB</text>
      </svg>
    );
  }
  if (trackId === 'realtime-scale') {
    return (
      <svg viewBox="0 0 220 58" className="h-14 w-full" fill="none">
        <rect x="6" y="18" width="42" height="22" rx="5" fill="#EC48991A" stroke="#EC489966" />
        <text x="27" y="32" textAnchor="middle" fill="#F9A8D4" fontSize="7" fontFamily="monospace">WSS</text>
        <path d="M48 29H74" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="74" y="18" width="48" height="22" rx="5" fill="#F973161A" stroke="#F9731666" />
        <text x="98" y="32" textAnchor="middle" fill="#FDBA74" fontSize="7" fontFamily="monospace">KAFKA</text>
        <path d="M122 29H138V14H150" stroke="#A78BFA" strokeWidth="1.3" />
        <path d="M122 29H138V44H150" stroke="#10B981" strokeWidth="1.3" />
        <rect x="150" y="5" width="62" height="18" rx="5" fill="#8B5CF61A" stroke="#8B5CF666" />
        <text x="181" y="17" textAnchor="middle" fill="#DDD6FE" fontSize="6.8" fontFamily="monospace">FAN-OUT</text>
        <rect x="150" y="35" width="62" height="18" rx="5" fill="#0EA5E91A" stroke="#0EA5E966" />
        <text x="181" y="47" textAnchor="middle" fill="#7DD3FC" fontSize="6.8" fontFamily="monospace">TIMELINE</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 58" className="h-14 w-full" fill="none">
      <rect x="6" y="18" width="46" height="22" rx="5" fill="#F59E0B1A" stroke="#F59E0B66" />
      <text x="29" y="32" textAnchor="middle" fill="#FCD34D" fontSize="6.8" fontFamily="monospace">WAIT RM</text>
      <path d="M52 29H74" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="74" y="18" width="52" height="22" rx="5" fill="#EF44441A" stroke="#EF444466" />
      <text x="100" y="32" textAnchor="middle" fill="#FCA5A5" fontSize="6.5" fontFamily="monospace">NX EX 600</text>
      <path d="M126 29H148" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="148" y="10" width="64" height="38" rx="6" fill="#3B82F61A" stroke="#3B82F688" />
      <text x="180" y="26" textAnchor="middle" fill="#93C5FD" fontSize="7" fontFamily="monospace">ACID SQL</text>
      <text x="180" y="38" textAnchor="middle" fill="#6EE7B7" fontSize="6.2" fontFamily="monospace">FOR UPDATE</text>
    </svg>
  );
}

export function TrackCards({ submissions, hasHydrated }: TrackCardsProps) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {LEARNING_TRACKS.map((track) => {
        const total = track.problemSlugs.length;
        const solved = hasHydrated
          ? track.problemSlugs.filter((slug) => {
              const list = submissions[slug] ?? [];
              return list.some((s) => s.result.score >= 80);
            }).length
          : 0;
        const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
        const firstUnsolved =
          track.problemSlugs.find((slug) => {
            if (!hasHydrated) return true;
            return !(submissions[slug] ?? []).some((s) => s.result.score >= 80);
          }) ?? track.problemSlugs[0];

        return (
          <Link
            key={track.id}
            href={`/problems/${firstUnsolved}`}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-800/90 bg-[#111114] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/45 hover:bg-[#141419]"
          >
            {/* Subtle top gradient wash */}
            <div
              className={cn(
                'pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b opacity-60 transition-opacity group-hover:opacity-90',
                track.accentGradient
              )}
            />

            <div className="relative z-10">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {track.subtitle} · {track.level}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-zinc-500">
                  <Clock className="h-3 w-3" />
                  {track.estimatedTime}
                </span>
              </div>

              <h3 className="text-[15px] font-semibold tracking-tight text-zinc-100 group-hover:text-white">
                {track.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                {track.description}
              </p>

              {/* Architecture mini diagram */}
              <div className="my-3 rounded-lg border border-zinc-800/80 bg-[#0B0B0F]/80 px-2 py-1">
                <TrackMiniSvg trackId={track.id} />
              </div>

              {/* Included problem chips */}
              <div className="flex flex-wrap gap-1.5">
                {track.problemSlugs.map((slug) => {
                  const p = PROBLEMS_BY_SLUG[slug];
                  if (!p) return null;
                  const isSolved =
                    hasHydrated && (submissions[slug] ?? []).some((s) => s.result.score >= 80);
                  return (
                    <span
                      key={slug}
                      className={cn(
                        'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium',
                        isSolved
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-400'
                      )}
                    >
                      <Layers className="h-2.5 w-2.5" />
                      {p.shortTitle}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Bottom Progress Bar */}
            <div className="relative z-10 mt-4 pt-3 border-t border-zinc-800/70">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-mono text-zinc-400">
                  {solved}/{total} mastered ({pct}%)
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-indigo-400 transition-transform group-hover:translate-x-0.5">
                  {solved === total && total > 0 ? 'Review' : 'Start'}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: pct === 100 ? '#10B981' : track.accentHex,
                  }}
                />
              </div>
            </div>
          </Link>
        );
      })}
    </section>
  );
}

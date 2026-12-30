'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Eye,
  History,
  RotateCcw,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import type { SubmissionRecord } from '@/lib/grading/types';
import { cn, formatRelativeTime, getScoreColorClass } from '@/lib/utils';

interface SubmissionsTabProps {
  submissions: SubmissionRecord[];
  onRestoreCanvas: (submissionId: string) => void;
  onInspectSubmission: (submission: SubmissionRecord) => void;
}

export function SubmissionsTab({
  submissions,
  onRestoreCanvas,
  onInspectSubmission,
}: SubmissionsTabProps) {
  const [restoredId, setRestoredId] = useState<string | null>(null);

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-500">
          <History className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-zinc-200">No submissions yet</h3>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500">
          Wire up your architecture on the right canvas and click{' '}
          <span className="font-medium text-indigo-400">Submit Architecture</span> to save snapshots and inspect rubric history here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Submission History ({submissions.length})
        </h2>
        <span className="text-[11px] text-zinc-500">Persisted locally</span>
      </div>

      <div className="space-y-2.5">
        {submissions.map((sub, idx) => {
          const { result } = sub;
          const isHybrid = result.mode === 'hybrid';
          const isRestored = restoredId === sub.id;

          return (
            <div
              key={sub.id}
              className="rounded-xl border border-zinc-800/90 bg-[#0E0E12] p-3.5 transition-colors hover:border-zinc-700"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-sm font-bold',
                      result.score >= 85
                        ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                        : result.score >= 65
                        ? 'border-indigo-500/40 bg-indigo-500/12 text-indigo-300'
                        : result.score >= 40
                        ? 'border-amber-500/40 bg-amber-500/12 text-amber-300'
                        : 'border-rose-500/40 bg-rose-500/12 text-rose-300'
                    )}
                  >
                    {result.score}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-zinc-100">
                        Attempt #{submissions.length - idx}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                          isHybrid
                            ? 'border-indigo-500/35 bg-indigo-500/12 text-indigo-300'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        )}
                      >
                        {isHybrid ? (
                          <Sparkles className="h-2.5 w-2.5" />
                        ) : (
                          <Cpu className="h-2.5 w-2.5" />
                        )}
                        {isHybrid ? 'Hybrid AI' : 'Deterministic'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10.5px] text-zinc-500">
                      <span>{formatRelativeTime(sub.timestamp)}</span>
                      <span>·</span>
                      <span>
                        {sub.snapshot.nodes.length} nodes / {sub.snapshot.edges.length} edges
                      </span>
                      <span>·</span>
                      <span className={getScoreColorClass(result.score)}>
                        {result.passedCriteria.length} passed
                      </span>
                      {result.antiPatterns.length > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-rose-400">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {result.antiPatterns.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-zinc-800/70 pt-2.5">
                <button
                  onClick={() => onInspectSubmission(sub)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
                >
                  <Eye className="h-3 w-3" />
                  View Report
                </button>
                <button
                  onClick={() => {
                    onRestoreCanvas(sub.id);
                    setRestoredId(sub.id);
                    setTimeout(() => setRestoredId(null), 1800);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition',
                    isRestored
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-indigo-500/35 bg-indigo-500/12 text-indigo-300 hover:bg-indigo-500/20'
                  )}
                >
                  {isRestored ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Restored!
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-3 w-3" />
                      Restore Canvas
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

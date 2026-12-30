'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { CriterionResult, RuleCategory } from '@/lib/grading/types';
import { cn } from '@/lib/utils';

const CATEGORY_LABELS: Record<RuleCategory, string> = {
  topology: 'Topology',
  component: 'Components',
  scaling: 'Scaling',
  data_consistency: 'Consistency',
  scratchpad: 'Scratchpad',
};

interface CriterionCardProps {
  item: CriterionResult;
}

function CriterionCard({ item }: CriterionCardProps) {
  const isPass = item.status === 'pass';
  const isPartial = item.status === 'partial';

  return (
    <div
      className={cn(
        'rounded-xl border p-3 transition-colors',
        isPass
          ? 'border-emerald-500/25 bg-emerald-950/10'
          : isPartial
          ? 'border-amber-500/30 bg-amber-950/12'
          : 'border-rose-500/25 bg-rose-950/10'
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2 min-w-0">
          {isPass ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : isPartial ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-100">{item.title}</span>
              <span className="rounded border border-zinc-800 bg-zinc-900/90 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-zinc-400">
                {CATEGORY_LABELS[item.category]}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
              {item.feedback}
            </p>
          </div>
        </div>

        <span
          className={cn(
            'shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10.5px] font-semibold',
            isPass
              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
              : isPartial
              ? 'border-amber-500/30 bg-amber-500/15 text-amber-300'
              : 'border-zinc-800 bg-zinc-900 text-zinc-400'
          )}
        >
          {item.pointsEarned}/{item.pointsPossible}
        </span>
      </div>
    </div>
  );
}

interface RubricBreakdownProps {
  passedCriteria: CriterionResult[];
  missedCriteria: CriterionResult[];
}

export function RubricBreakdown({ passedCriteria, missedCriteria }: RubricBreakdownProps) {
  return (
    <div className="space-y-4">
      {missedCriteria.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
              Missed & Partial Criteria ({missedCriteria.length})
            </h3>
            <span className="font-mono text-[10px] text-zinc-500">Fix for max score</span>
          </div>
          <div className="space-y-2">
            {missedCriteria.map((item) => (
              <CriterionCard key={item.ruleId} item={item} />
            ))}
          </div>
        </section>
      )}

      {passedCriteria.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            Passed Criteria ({passedCriteria.length})
          </h3>
          <div className="space-y-2">
            {passedCriteria.map((item) => (
              <CriterionCard key={item.ruleId} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

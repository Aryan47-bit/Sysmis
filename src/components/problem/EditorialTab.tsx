'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChevronDown, Code2, Lightbulb } from 'lucide-react';
import type { SystemDesignProblem } from '@/lib/grading/types';
import { getBeginnerGuide } from '@/data/beginnerGuides';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn } from '@/lib/utils';

interface EditorialTabProps {
  problem: SystemDesignProblem;
}

export function EditorialTab({ problem }: EditorialTabProps) {
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  const [showFullDeepDive, setShowFullDeepDive] = useState(!isBeginner);
  const guide = getBeginnerGuide(problem);

  return (
    <div className="space-y-5 p-6">
      {/* Beginner Big-Picture Guide first */}
      {isBeginner && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-4">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Lightbulb className="h-4 w-4 text-emerald-400" />
              Plain-English Solution Summary
            </div>
            <p className="text-[14px] leading-relaxed text-slate-100">{guide.tldr}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{guide.analogy}</p>
          </div>

          <div className="rounded-2xl bg-[#141822] p-4">
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {guide.firstSteps.length} Easy {guide.firstSteps.length === 1 ? 'Step' : 'Steps'} to Build It on the Canvas
            </h3>
            <ol className="space-y-2">
              {guide.firstSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[13.5px] text-slate-200">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 font-mono text-[11px] font-bold text-indigo-300">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            type="button"
            onClick={() => setShowFullDeepDive((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#141822] px-4 py-3 text-xs font-medium text-slate-200 transition hover:bg-slate-800/70"
          >
            <span className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-indigo-400" />
              {showFullDeepDive
                ? 'Hide Technical Deep Dive (SQL, API & Math)'
                : 'Show Technical Deep Dive (SQL, API & Math)'}
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-slate-400 transition-transform',
                showFullDeepDive && 'rotate-180'
              )}
            />
          </button>
        </div>
      )}

      {(!isBeginner || showFullDeepDive) && (
        <>
          <article className="editorial-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {problem.editorialMarkdown}
            </ReactMarkdown>
          </article>

          <div className="rounded-2xl bg-[#141822] p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              How Your Diagram Is Graded
            </h3>
            <div className="space-y-2">
              {problem.deterministicRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start justify-between gap-3 rounded-xl bg-[#0E1118] px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-100">{rule.title}</span>
                      {rule.isAntiPattern && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-rose-300">
                          Penalty
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">{rule.description}</p>
                  </div>
                  <span
                    className={
                      rule.isAntiPattern
                        ? 'shrink-0 font-mono text-xs font-semibold text-rose-400'
                        : 'shrink-0 font-mono text-xs font-semibold text-indigo-400'
                    }
                  >
                    {rule.isAntiPattern ? `-${rule.weight}` : `+${rule.weight}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

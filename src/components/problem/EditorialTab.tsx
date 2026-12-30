'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { SystemDesignProblem } from '@/lib/grading/types';

interface EditorialTabProps {
  problem: SystemDesignProblem;
}

export function EditorialTab({ problem }: EditorialTabProps) {
  return (
    <div className="space-y-6 p-5">
      <article className="editorial-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {problem.editorialMarkdown}
        </ReactMarkdown>
      </article>

      {/* Weighted Rubric Breakdown Reference */}
      <div className="rounded-xl border border-zinc-800/90 bg-[#0D0D11] p-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Reference Evaluation Rubric
        </h3>
        <div className="space-y-2">
          {problem.deterministicRules.map((rule) => (
            <div
              key={rule.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-zinc-800/70 bg-[#121216] px-3 py-2"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-200">{rule.title}</span>
                  {rule.isAntiPattern && (
                    <span className="rounded border border-rose-500/35 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-rose-300">
                      Penalty
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11.5px] text-zinc-500">{rule.description}</p>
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
    </div>
  );
}

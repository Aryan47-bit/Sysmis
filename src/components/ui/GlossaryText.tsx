'use client';

import React, { useMemo, useState } from 'react';
import { GLOSSARY_ENTRIES, type GlossaryEntry } from '@/data/glossary';
import { BookOpen, Lightbulb, Sparkles } from 'lucide-react';

interface GlossaryTextProps {
  text: string;
  enableTooltips?: boolean;
}

// Build fast lookup regex ordered longest-first so "API Gateway" beats "API", "Consistent Hashing" beats "Hash"
const ALL_TERMS: Array<{ pattern: string; entry: GlossaryEntry }> = [];
for (const entry of GLOSSARY_ENTRIES) {
  for (const m of entry.match) {
    ALL_TERMS.push({ pattern: m, entry });
  }
}
ALL_TERMS.sort((a, b) => b.pattern.length - a.pattern.length);

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TERM_REGEX = new RegExp(
  `\\b(${ALL_TERMS.map((t) => escapeRe(t.pattern)).join('|')})\\b`,
  'gi'
);

const TERM_LOOKUP = new Map<string, GlossaryEntry>();
for (const t of ALL_TERMS) {
  TERM_LOOKUP.set(t.pattern.toLowerCase(), t.entry);
}

function GlossaryChip({ label, entry }: { label: string; entry: GlossaryEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline cursor-help border-b border-dotted border-indigo-400/60 text-indigo-200 transition hover:border-indigo-300 hover:text-indigo-100"
      >
        {label}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 block w-72 -translate-x-1/2 rounded-xl border border-indigo-500/35 bg-[#151924] p-3 text-left shadow-2xl"
        >
          <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
            <BookOpen className="h-3 w-3" />
            {entry.term}
          </span>
          <span className="block text-[11.5px] leading-relaxed text-zinc-200">
            {entry.plain}
          </span>
          <span className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1.5 text-[11px] leading-snug text-amber-200">
            <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
            <span>{entry.analogy}</span>
          </span>
          <span className="mt-1.5 flex items-start gap-1.5 text-[10.5px] leading-snug text-emerald-300/90">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
            <span>{entry.whenToUse}</span>
          </span>
        </span>
      )}
    </span>
  );
}

/**
 * Renders text cleanly, turning inline `backtick` segments into code pills
 * and (when enableTooltips is true) highlighting system design jargon with
 * interactive beginner-friendly tooltip popovers.
 */
export function GlossaryText({ text, enableTooltips = true }: GlossaryTextProps) {
  const parts = useMemo(() => {
    // First split by inline backticks so code snippets are rendered cleanly as <code>
    const segments = text.split(/(`[^`]+`)/g);
    const seenTerms = new Set<string>(); // Only tooltip first occurrence per block for calm reading!

    return segments.map((seg, segIdx) => {
      if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
        return (
          <code
            key={`c-${segIdx}`}
            className="mx-0.5 rounded border border-slate-700/80 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[0.88em] text-indigo-200"
          >
            {seg.slice(1, -1)}
          </code>
        );
      }

      if (!enableTooltips) {
        return <React.Fragment key={`t-${segIdx}`}>{seg}</React.Fragment>;
      }

      const nodes: React.ReactNode[] = [];
      let lastIndex = 0;
      TERM_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = TERM_REGEX.exec(seg)) !== null) {
        const start = match.index;
        const matchedStr = match[0];
        const entry = TERM_LOOKUP.get(matchedStr.toLowerCase());

        if (entry && !seenTerms.has(entry.term)) {
          seenTerms.add(entry.term);
          if (start > lastIndex) {
            nodes.push(seg.slice(lastIndex, start));
          }
          nodes.push(
            <GlossaryChip
              key={`g-${segIdx}-${start}`}
              label={matchedStr}
              entry={entry}
            />
          );
          lastIndex = start + matchedStr.length;
        }
      }

      if (lastIndex < seg.length) {
        nodes.push(seg.slice(lastIndex));
      }

      return <React.Fragment key={`r-${segIdx}`}>{nodes}</React.Fragment>;
    });
  }, [text, enableTooltips]);

  return <>{parts}</>;
}

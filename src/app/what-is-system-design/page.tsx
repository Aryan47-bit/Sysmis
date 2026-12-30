'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BLOCK_DEEP_DIVES,
  BLOCK_GROUPS,
  PROTOCOL_TERMS,
  THREE_CORE_GOALS,
} from '@/data/foundationsGuide';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { cn } from '@/lib/utils';

type SectionId = 'basics' | 'terms' | 'blocks' | 'grading';

export default function WhatIsSystemDesignPage() {
  const [termSearch, setTermSearch] = useState('');
  const [blockSearch, setBlockSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<'All' | (typeof BLOCK_GROUPS)[number]>('All');

  const filteredTerms = useMemo(() => {
    const q = termSearch.trim().toLowerCase();
    if (!q) return PROTOCOL_TERMS;
    return PROTOCOL_TERMS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.oneLiner.toLowerCase().includes(q) ||
        t.analogy.toLowerCase().includes(q) ||
        t.shortTag.toLowerCase().includes(q)
    );
  }, [termSearch]);

  const filteredBlocks = useMemo(() => {
    const q = blockSearch.trim().toLowerCase();
    return BLOCK_DEEP_DIVES.filter((b) => {
      if (activeGroup !== 'All' && b.group !== activeGroup) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.what.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.analogy.toLowerCase().includes(q)
      );
    });
  }, [blockSearch, activeGroup]);

  const jumpLinks: Array<{ id: SectionId; label: string }> = [
    { id: 'basics', label: '1. What is System Design?' },
    { id: 'terms', label: '2. HTTP, TLS, TTL & Terms' },
    { id: 'blocks', label: '3. All 15 Building Blocks' },
    { id: 'grading', label: '4. How Sysmis Judges Answers' },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 pb-20 pt-8 lg:px-6">
      {/* Calm Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-br from-[#141A2A] via-[#11151F] to-[#0D1017] p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            Zero Coding Required · Plain-English Handbook
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            What is System Design?
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-slate-300">
            If you have never built an app or written a line of code, you are in the right place. This guide explains how big apps like YouTube, WhatsApp, and Ticketmaster stay fast and online — using everyday analogies instead of textbook jargon.
          </p>

          {/* Jump Links */}
          <div className="mt-6 flex flex-wrap gap-2">
            {jumpLinks.map((j) => (
              <a
                key={j.id}
                href={`#${j.id}`}
                className="rounded-xl border border-slate-700/80 bg-[#0D1017]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-indigo-400/60 hover:text-white"
              >
                {j.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1: What Even Is System Design? */}
      <section id="basics" className="scroll-mt-20 space-y-6">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Chapter 1 · Start Here
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white">
            Lemonade Stand vs. Running Coffee Shops Worldwide
          </h2>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#12151D] p-6 text-[14.5px] leading-relaxed text-slate-200">
          <p>
            <strong className="text-white">Coding</strong> is figuring out the recipe for one great cup of lemonade.{' '}
            <strong className="text-indigo-300">System Design</strong> is figuring out how to serve{' '}
            <strong>10 million thirsty people at the exact same time</strong> without running out of lemons, mixing up orders, or making anyone wait 20 minutes.
          </p>
          <p className="text-slate-300">
            Every website or app you have ever used — even huge ones — is just a bunch of regular computers passing notes to each other. When a single laptop cannot handle the crowd anymore, engineers sketch a blueprint deciding: <em>Which computers greet visitors? Where do we store files? How do we keep popular stuff fast?</em> That blueprint is System Design.
          </p>

          {/* Simple 4-Picture Flow */}
          <div className="mt-5 grid grid-cols-1 gap-3 pt-2 sm:grid-cols-4">
            {[
              { step: '1. Your Phone', desc: 'You tap a link or press "Send" (Client).', color: 'border-slate-700 bg-[#0D1017]' },
              { step: '2. Directions', desc: 'DNS looks up where the website lives.', color: 'border-sky-500/30 bg-sky-950/15' },
              { step: '3. Worker Box', desc: 'An App Server checks rules & prepares a reply.', color: 'border-indigo-500/30 bg-indigo-950/20' },
              { step: '4. Filing Cabinet', desc: 'A Database remembers it for next time.', color: 'border-emerald-500/30 bg-emerald-950/15' },
            ].map((item) => (
              <div key={item.step} className={cn('rounded-xl border p-3.5', item.color)}>
                <div className="text-xs font-bold text-white">{item.step}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Core Goals */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {THREE_CORE_GOALS.map((g, i) => {
            const icons = [Zap, ShieldCheck, CheckCircle2];
            const Icon = icons[i];
            const colors = ['text-amber-400', 'text-emerald-400', 'text-indigo-400'];
            return (
              <div key={g.title} className="rounded-2xl border border-slate-800/90 bg-[#12151D] p-5">
                <Icon className={cn('h-5 w-5', colors[i])} />
                <h3 className="mt-3 text-base font-semibold text-white">{g.title}</h3>
                <p className="mt-1.5 text-xs italic text-amber-200/90">&ldquo;{g.analogy}&rdquo;</p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{g.plain}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: HTTP, TLS, TTL & Core Internet Terms */}
      <section id="terms" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
              Chapter 2 · Core Vocabulary
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Internet Words Explained Simply (HTTP, TLS, TTL &amp; more)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              The small set of words you will see everywhere before tackling any problem.
            </p>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              id="terms-search"
              name="termsSearch"
              type="text"
              value={termSearch}
              onChange={(e) => setTermSearch(e.target.value)}
              placeholder="Search HTTP, TLS, TTL..."
              className="w-full rounded-lg border border-slate-800 bg-[#12151D] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTerms.map((term) => (
            <article
              key={term.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#12151D] p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-white">{term.name}</h3>
                  <span className="rounded-full bg-sky-500/12 px-2.5 py-0.5 text-[10.5px] font-medium text-sky-300">
                    {term.shortTag}
                  </span>
                </div>
                <p className="text-[13.5px] leading-relaxed text-slate-200">{term.oneLiner}</p>

                <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-100">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{term.analogy}</span>
                </div>

                <ul className="mt-3 space-y-1.5">
                  {term.howItWorks.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {term.example && (
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0D12] p-2.5 font-mono text-[11px] leading-relaxed text-indigo-200">
                    {term.example.lines.join('\n')}
                  </pre>
                )}
              </div>

              <p className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11.5px] text-slate-400">
                <strong className="text-slate-200">Good to know:</strong> {term.watchOut}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 3: All 15 Building Blocks in Detail */}
      <section id="blocks" className="scroll-mt-20 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Chapter 3 · The Toolbox
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">
              All 15 Building Blocks Explained in Detail
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Every block you can drag onto the Sysmis canvas — what it does, how it works inside, and common beginner traps.
            </p>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              id="blocks-search"
              name="blocksSearch"
              type="text"
              value={blockSearch}
              onChange={(e) => setBlockSearch(e.target.value)}
              placeholder="Search Redis, Queue, SQL..."
              className="w-full rounded-lg border border-slate-800 bg-[#12151D] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...BLOCK_GROUPS] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setActiveGroup(g)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                activeGroup === g
                  ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/40'
                  : 'bg-[#12151D] text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              )}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredBlocks.map((b) => {
            const meta = COMPONENT_CATALOG_MAP[b.type];
            return (
              <article
                key={b.type}
                id={`block-${b.type}`}
                className="rounded-2xl border border-slate-800/90 bg-[#12151D] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                        meta.borderClass,
                        meta.bgClass,
                        meta.textClass
                      )}
                    >
                      <ComponentIcon type={b.type} className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{b.name}</h3>
                      <p className="text-xs text-slate-400">{b.tagline}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[10.5px] font-medium text-slate-300">
                    {b.group}
                  </span>
                </div>

                <p className="mt-4 text-[14px] leading-relaxed text-slate-200">{b.what}</p>

                <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-100">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    <strong className="text-amber-300">Everyday analogy:</strong> {b.analogy}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-[#0D1017] p-3.5">
                    <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                      How it works
                    </h4>
                    <ul className="space-y-1.5">
                      {b.howItWorks.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5 rounded-xl bg-[#0D1017] p-3.5 text-xs">
                    <div>
                      <span className="font-semibold text-emerald-300">Use it when: </span>
                      <span className="text-slate-300">{b.useWhen.join(' ')}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-200">Skip it when: </span>
                      <span className="text-slate-400">{b.skipWhen}</span>
                    </div>
                    <div className="border-t border-slate-800/80 pt-2 text-rose-200/90">
                      <strong className="text-rose-300">Common beginner mistake: </strong>
                      {b.beginnerMistake}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: Transparent Explanation of How Sysmis Judges Answers */}
      <section id="grading" className="scroll-mt-20 space-y-5">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Chapter 4 · Under the Hood
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white">
            How Does Sysmis Judge Your Answers?
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Unlike multiple-choice quizzes, system design has no single right picture. Here is exactly how our checker scores your canvas transparently in ~1 millisecond — no mystery and no API key required.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/30 bg-[#12151D] p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Cpu className="h-4.5 w-4.5" />
              Default: Deterministic Graph Engine (100% Local)
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              Every time you click <strong className="text-white">Check Design</strong>, our server reads the boxes (nodes), arrows (edges), tags, notes, and scratchpad text on your screen and runs 5 strict rule checks:
            </p>
            <ol className="mt-3 space-y-2 text-xs text-slate-200">
              <li><strong>1. Minimum completeness:</strong> Checks you placed at least 2 connected blocks.</li>
              <li><strong>2. Path tracing (BFS):</strong> Follows arrows from <code>Client</code> to verify traffic actually reaches your servers, cache, and database — and flags disconnected boxes (<code>-5 pts</code> each).</li>
              <li><strong>3. Safety anti-patterns:</strong> Flags dangerous shortcuts like connecting <code>Client → Database</code> directly (<code>-15 pts</code>) or skipping a Load Balancer on harder problems (<code>-8 pts</code>).</li>
              <li><strong>4. Problem-specific rubric:</strong> Checks each problem&apos;s weighted rules (e.g., does URL Shortener have a Cache on the read path? Does Ticket Booking use SQL?). If an arrow points backward, it awards half credit and tells you.</li>
              <li><strong>5. Tags &amp; notes keywords:</strong> Reads labels, Node Inspector tags (like <code>TTL</code>, <code>Base62</code>, <code>Lock</code>), and optional scratchpad notes so your reasoning earns credit too.</li>
            </ol>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-[#12151D] p-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-300">
                <Sparkles className="h-4.5 w-4.5" />
                Optional: Hybrid AI + Rules Mode
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                If you optionally configure an <code>OPENAI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code> in <code>.env</code>, Sysmis runs the exact same Deterministic Engine <strong>first</strong>, then asks an AI interviewer to review your written trade-offs and add extra nuanced tips (capped at ±8 points so grading stays grounded). If no key is set or the API fails, it falls back seamlessly to rules-only mode.
              </p>

              <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-100">
                <strong className="text-amber-300">Honest limitation:</strong> In zero-key rules mode, the checker verifies <em>structure, arrow paths, and expected keywords</em> — it cannot read your mind for creative alternative trade-offs the way a human senior engineer would. Treat the score as a guided checklist, not a final verdict!
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/learn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Practice With Guided Lessons
              </Link>
              <Link
                href="/problems/url-shortener"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                <Network className="h-3.5 w-3.5" />
                Try #1 URL Shortener
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/discussions"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Common Q&amp;A
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

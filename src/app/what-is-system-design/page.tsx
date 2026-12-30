'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Cpu,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
} from '@xyflow/react';
import type { ComponentType, SystemFlowNode } from '@/lib/grading/types';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import {
  BLOCK_DEEP_DIVES,
  BLOCK_GROUPS,
  PROTOCOL_TERMS,
} from '@/data/foundationsGuide';
import { cn } from '@/lib/utils';

const NODE_TYPES = { systemNode: CustomSystemNode };

interface StorySlide {
  id: number;
  title: string;
  body: string; // STRICTLY max 2 short sentences!
  nodes: Array<{
    id: string;
    type: ComponentType;
    label: string;
    sublabel: string;
    x: number;
    y: number;
    status?: 'normal' | 'bottleneck' | 'healthy';
    isNew?: boolean;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    label: string;
    status?: 'normal' | 'congested' | 'optimized';
  }>;
}

const STORY_SLIDES: StorySlide[] = [
  {
    id: 1,
    title: 'Every app starts as just 3 boxes.',
    body: 'Your phone asks a computer for something, and that computer checks a notebook where things are saved. That is literally it.',
    nodes: [
      { id: 's1-1', type: 'client', label: 'Your Phone', sublabel: 'Asks for stuff', x: 10, y: 105 },
      { id: 's1-2', type: 'app_server', label: 'Worker Box', sublabel: 'Runs the app', x: 265, y: 105 },
      { id: 's1-3', type: 'sql_db', label: 'Notebook', sublabel: 'Saves data', x: 520, y: 105 },
    ],
    edges: [
      { id: 'e1-1', source: 's1-1', target: 's1-2', label: 'Ask' },
      { id: 'e1-2', source: 's1-2', target: 's1-3', label: 'Save / Read' },
    ],
  },
  {
    id: 2,
    title: 'Then your app gets famous.',
    body: 'One worker box works great for 50 friends. When 50,000 strangers click at once, it jams and crashes.',
    nodes: [
      { id: 's2-1', type: 'client', label: '50K Strangers', sublabel: 'All at once!', x: 10, y: 105, status: 'bottleneck' },
      { id: 's2-2', type: 'app_server', label: '1 Worker Box', sublabel: 'Overloaded!', x: 265, y: 105, status: 'bottleneck' },
      { id: 's2-3', type: 'sql_db', label: '1 Notebook', sublabel: 'Frozen!', x: 520, y: 105, status: 'bottleneck' },
    ],
    edges: [
      { id: 'e2-1', source: 's2-1', target: 's2-2', label: 'Traffic flood!', status: 'congested' },
      { id: 'e2-2', source: 's2-2', target: 's2-3', label: 'Too slow!', status: 'congested' },
    ],
  },
  {
    id: 3,
    title: 'So you hire helpers and keep notes.',
    body: 'A traffic director spreads crowds across more worker boxes. A fast sticky-note pad remembers popular answers instantly.',
    nodes: [
      { id: 's3-1', type: 'client', label: '50K Strangers', sublabel: 'Smooth!', x: 0, y: 105, status: 'healthy' },
      { id: 's3-2', type: 'load_balancer', label: 'Traffic Director', sublabel: 'Load Balancer', x: 215, y: 105, status: 'healthy', isNew: true },
      { id: 's3-3', type: 'app_server', label: '5 Worker Boxes', sublabel: 'Shared work', x: 430, y: 105, status: 'healthy' },
      { id: 's3-4', type: 'cache', label: 'Sticky Notes', sublabel: 'Cache', x: 650, y: 25, status: 'healthy', isNew: true },
      { id: 's3-5', type: 'sql_db', label: 'Notebook', sublabel: 'Rare misses', x: 650, y: 185, status: 'healthy' },
    ],
    edges: [
      { id: 'e3-1', source: 's3-1', target: 's3-2', label: 'Even', status: 'optimized' },
      { id: 'e3-2', source: 's3-2', target: 's3-3', label: 'Split', status: 'optimized' },
      { id: 'e3-3', source: 's3-3', target: 's3-4', label: 'Instant!', status: 'optimized' },
      { id: 'e3-4', source: 's3-3', target: 's3-5', label: 'Backup', status: 'normal' },
    ],
  },
  {
    id: 4,
    title: 'Slow chores & big videos step aside.',
    body: 'Photos sit in local shops close to viewers instead of slowing your main box. Slow chores like emails wait on a kitchen ticket rail.',
    nodes: [
      { id: 's4-1', type: 'cdn', label: 'Local Copies', sublabel: 'CDN + Storage', x: 20, y: 35, status: 'healthy', isNew: true },
      { id: 's4-2', type: 'app_server', label: 'Worker Boxes', sublabel: 'Stay fast!', x: 20, y: 185, status: 'healthy' },
      { id: 's4-3', type: 'message_queue', label: 'Ticket Rail', sublabel: 'Queue', x: 290, y: 185, status: 'healthy', isNew: true },
      { id: 's4-4', type: 'worker', label: 'Back Kitchen', sublabel: 'Sends emails', x: 560, y: 185, status: 'healthy', isNew: true },
    ],
    edges: [
      { id: 'e4-1', source: 's4-2', target: 's4-3', label: 'Drop job', status: 'optimized' },
      { id: 'e4-2', source: 's4-3', target: 's4-4', label: 'Handle later', status: 'optimized' },
    ],
  },
  {
    id: 5,
    title: 'That’s all System Design is.',
    body: 'It’s not memorizing giant scary diagrams. It’s just asking: "Where will the crowd jam next, and which simple helper fixes it?"',
    nodes: [
      { id: 's5-1', type: 'client', label: 'People', sublabel: 'Worldwide', x: 0, y: 105, status: 'healthy' },
      { id: 's5-2', type: 'load_balancer', label: 'Front Door', sublabel: 'Even & Safe', x: 220, y: 105, status: 'healthy' },
      { id: 's5-3', type: 'app_server', label: 'App Fleet', sublabel: 'Scales up', x: 440, y: 105, status: 'healthy' },
      { id: 's5-4', type: 'cache', label: 'Fast Memory', sublabel: 'Speed', x: 660, y: 20, status: 'healthy' },
      { id: 's5-5', type: 'sql_db', label: 'Storage', sublabel: 'Safety', x: 660, y: 190, status: 'healthy' },
    ],
    edges: [
      { id: 'e5-1', source: 's5-1', target: 's5-2', label: 'HTTPS', status: 'optimized' },
      { id: 'e5-2', source: 's5-2', target: 's5-3', label: 'Route', status: 'optimized' },
      { id: 'e5-3', source: 's5-3', target: 's5-4', label: 'Fast', status: 'optimized' },
      { id: 'e5-4', source: 's5-3', target: 's5-5', label: 'Safe', status: 'optimized' },
    ],
  },
];

function FitSlide({ k }: { k: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 280 });
    });
    return () => cancelAnimationFrame(id);
  }, [k, fitView]);
  return null;
}

export default function WhatIsSystemDesignPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showDict, setShowDict] = useState(false);
  const [dictSearch, setDictSearch] = useState('');
  const [dictGroup, setDictGroup] = useState<'All' | (typeof BLOCK_GROUPS)[number]>('All');

  const slide = STORY_SLIDES[slideIdx];

  const nodes: SystemFlowNode[] = useMemo(
    () =>
      slide.nodes.map((n) => ({
        id: n.id,
        type: 'systemNode',
        position: { x: n.x, y: n.y },
        draggable: false,
        selectable: false,
        connectable: false,
        data: {
          componentType: n.type,
          label: n.label,
          sublabel: n.sublabel,
          tags: [],
          notes: '',
          status: n.status ?? 'normal',
          isNew: n.isNew,
        },
      })),
    [slide]
  );

  const edges: Edge[] = useMemo(
    () =>
      slide.edges.map((e) => {
        const st = e.status ?? 'normal';
        const stroke =
          st === 'congested' ? '#EF4444' : st === 'optimized' ? '#10B981' : '#6366F1';
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          type: 'smoothstep',
          animated: true,
          className:
            st === 'congested'
              ? 'edge-animated-congested'
              : st === 'optimized'
              ? 'edge-animated-optimized'
              : 'edge-animated-normal',
          style: { stroke, strokeWidth: st === 'congested' ? 2.4 : 1.9 },
          labelStyle: {
            fill: st === 'congested' ? '#FCA5A5' : st === 'optimized' ? '#6EE7B7' : '#C7D2FE',
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            fontSize: 10,
            fontWeight: 600,
          },
          labelBgStyle: { fill: '#0E1118', fillOpacity: 0.94 },
          labelBgPadding: [5, 3] as [number, number],
          labelBgBorderRadius: 4,
          markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 14, height: 14 },
        };
      }),
    [slide]
  );

  const filteredTerms = useMemo(() => {
    const q = dictSearch.trim().toLowerCase();
    if (!q) return PROTOCOL_TERMS;
    return PROTOCOL_TERMS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.oneLiner.toLowerCase().includes(q) ||
        t.analogy.toLowerCase().includes(q)
    );
  }, [dictSearch]);

  const filteredBlocks = useMemo(() => {
    const q = dictSearch.trim().toLowerCase();
    return BLOCK_DEEP_DIVES.filter((b) => {
      if (dictGroup !== 'All' && b.group !== dictGroup) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.what.toLowerCase().includes(q) ||
        b.analogy.toLowerCase().includes(q)
      );
    });
  }, [dictSearch, dictGroup]);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-20 pt-9 lg:px-6">
      {/* Calm 5-Slide Picture Story */}
      <section className="rounded-3xl border border-slate-800/90 bg-[#12151D] p-6 shadow-xl sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Slide {slide.id} of {STORY_SLIDES.length}
          </span>
          <div className="flex gap-1.5">
            {STORY_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Go to slide ${s.id}`}
                className={cn(
                  'h-2 rounded-full transition-all',
                  idx === slideIdx ? 'w-7 bg-indigo-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                )}
              />
            ))}
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {slide.title}
        </h1>
        <p className="mt-2.5 text-[16px] leading-relaxed text-slate-300">
          {slide.body}
        </p>

        {/* Big Clean Visual */}
        <div className="relative mt-6 h-[290px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0D12]">
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={NODE_TYPES}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnDrag={false}
              zoomOnScroll={false}
              fitView
              proOptions={{ hideAttribution: true }}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1}
                color={slide.id === 2 ? '#451a22' : '#242a38'}
              />
              <FitSlide k={`slide-${slide.id}`} />
            </ReactFlow>
          </ReactFlowProvider>
        </div>

        {/* Simple Prev / Next */}
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            disabled={slideIdx === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {slideIdx < STORY_SLIDES.length - 1 ? (
            <button
              type="button"
              onClick={() => setSlideIdx((i) => i + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Sparkles className="h-4 w-4" />
              Play Level 1 Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Quiet, Optional Reference Dictionary Toggle */}
      <div className="text-center">
        <button
          type="button"
          onClick={() => setShowDict((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-[#12151D] px-4 py-2 text-xs font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
        >
          <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
          <span>
            {showDict
              ? 'Hide Reference Dictionary'
              : 'Curious about HTTP, TLS, TTL, all 15 blocks, or how grading works? Open Dictionary'}
          </span>
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showDict && 'rotate-180')} />
        </button>
      </div>

      {/* Optional Deep-Dive Dictionary (Hidden by Default!) */}
      {showDict && (
        <div className="space-y-8 rounded-3xl border border-slate-800/80 bg-[#0F121A] p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="dict-search"
              name="dictSearch"
              type="text"
              value={dictSearch}
              onChange={(e) => setDictSearch(e.target.value)}
              placeholder="Search HTTP, TLS, TTL, Redis, Queue, SQL..."
              className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
            />
          </div>

          {/* Core Terms */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-sky-400">
              Internet Words (HTTP, TLS, TTL &amp; more)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredTerms.map((term) => (
                <div key={term.id} className="rounded-2xl border border-slate-800 bg-[#12151D] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{term.name}</h3>
                    <span className="text-[10px] text-sky-300">{term.shortTag}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{term.oneLiner}</p>
                  <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-500/8 p-2 text-[11px] text-amber-200">
                    <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                    <span>{term.analogy}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* All 15 Building Blocks */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-400">
                All 15 Building Blocks
              </h2>
              <div className="flex flex-wrap gap-1">
                {(['All', ...BLOCK_GROUPS] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDictGroup(g)}
                    className={cn(
                      'rounded-md px-2 py-1 text-[10.5px] font-medium transition',
                      dictGroup === g ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 hover:bg-slate-800'
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredBlocks.map((b) => {
                const meta = COMPONENT_CATALOG_MAP[b.type];
                return (
                  <div key={b.type} className="rounded-2xl border border-slate-800 bg-[#12151D] p-4">
                    <div className="flex items-center gap-2.5">
                      <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg border', meta.borderClass, meta.bgClass, meta.textClass)}>
                        <ComponentIcon type={b.type} className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{b.name}</h3>
                        <p className="text-[10.5px] text-slate-400">{b.tagline}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{b.what}</p>
                    <p className="mt-2 text-[11px] text-rose-300/90">
                      <strong>Avoid:</strong> {b.beginnerMistake}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Transparent Grading Note */}
          <section className="rounded-2xl border border-emerald-500/25 bg-[#12151D] p-4 text-xs leading-relaxed text-slate-300">
            <div className="mb-1.5 flex items-center gap-2 font-semibold text-emerald-300">
              <Cpu className="h-4 w-4" />
              How Sysmis Judges Your Diagrams
            </div>
            Checks arrow paths from Client using BFS graph traversal, flags disconnected boxes (-5 pts) or direct Client → Storage shortcuts (-15 pts), checks each problem&apos;s required building blocks (50% credit if an arrow points backward), and scans node tags &amp; notes for key concepts. Optional OpenAI/Anthropic keys add extra trade-off notes capped at ±8 pts.
          </section>
        </div>
      )}
    </div>
  );
}

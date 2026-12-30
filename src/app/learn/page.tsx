'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
} from '@xyflow/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import type { ComponentType, SystemFlowNode } from '@/lib/grading/types';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn } from '@/lib/utils';

const NODE_TYPES = { systemNode: CustomSystemNode };

interface PrimerLesson {
  id: string;
  title: string;
  subtitle: string;
  analogy: string;
  plainExplanation: string;
  defaultLoad: number; // slider 1..100 (represents 10 -> 100,000 users)
  breakThreshold: number; // load above which unfixed diagram turns red
  fixLabel: string;
  fixExplain: string;
  unfixedNodes: Array<{
    id: string;
    type: ComponentType;
    label: string;
    sublabel: string;
    position: { x: number; y: number };
    overloads?: boolean;
  }>;
  unfixedEdges: Array<{ id: string; source: string; target: string; label: string }>;
  fixedNodes: Array<{
    id: string;
    type: ComponentType;
    label: string;
    sublabel: string;
    position: { x: number; y: number };
    isNew?: boolean;
  }>;
  fixedEdges: Array<{ id: string; source: string; target: string; label: string }>;
}

const PRIMER_LESSONS: PrimerLesson[] = [
  {
    id: 'lesson-1-basics',
    title: '1. How a Tiny Website Works',
    subtitle: 'Just 3 boxes power almost everything on the internet.',
    analogy: 'Think of a tiny neighborhood cafe: the Customer walks in, asks the Cashier for coffee, and the Cashier checks the Pantry.',
    plainExplanation:
      'Every app starts with a Client (your phone/browser), a Server (runs your code), and a Database (saves accounts, posts, and orders permanently). Drag the traffic slider to see what happens when 50,000 people visit at once!',
    defaultLoad: 25,
    breakThreshold: 55,
    fixLabel: 'Add More Servers + Load Balancer',
    fixExplain:
      'Adding a Load Balancer lets you hire 3 cashiers instead of 1 — traffic spreads out smoothly and nobody waits in a frozen line.',
    unfixedNodes: [
      { id: 'u-c', type: 'client', label: 'Visitors', sublabel: 'Phones & Laptops', position: { x: 20, y: 120 } },
      { id: 'u-s', type: 'app_server', label: '1 App Server', sublabel: 'Runs your code', position: { x: 280, y: 120 }, overloads: true },
      { id: 'u-d', type: 'sql_db', label: 'Database', sublabel: 'Saves everything', position: { x: 540, y: 120 } },
    ],
    unfixedEdges: [
      { id: 'ue1', source: 'u-c', target: 'u-s', label: 'Ask for page' },
      { id: 'ue2', source: 'u-s', target: 'u-d', label: 'Look up data' },
    ],
    fixedNodes: [
      { id: 'f-c', type: 'client', label: 'Visitors', sublabel: 'Spread evenly', position: { x: 10, y: 120 } },
      { id: 'f-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Traffic director', position: { x: 240, y: 120 }, isNew: true },
      { id: 'f-s', type: 'app_server', label: 'Server Fleet (5×)', sublabel: 'Shared work', position: { x: 470, y: 120 } },
      { id: 'f-d', type: 'sql_db', label: 'Database', sublabel: 'Saves everything', position: { x: 700, y: 120 } },
    ],
    fixedEdges: [
      { id: 'fe1', source: 'f-c', target: 'f-lb', label: 'HTTPS' },
      { id: 'fe2', source: 'f-lb', target: 'f-s', label: 'Spread load' },
      { id: 'fe3', source: 'f-s', target: 'f-d', label: 'Look up' },
    ],
  },
  {
    id: 'lesson-2-cache',
    title: '2. Asking the Same Question Twice',
    subtitle: 'Why a Cache makes apps feel 50× faster.',
    analogy: 'Instead of walking down to the basement filing cabinet (Database) 10,000 times for the same popular sheet, keep a sticky note on your desk (Cache)!',
    plainExplanation:
      'Even with many App Servers, if everyone clicks the exact same viral post or link, the single Database gets jammed answering the same question over and over.',
    defaultLoad: 70,
    breakThreshold: 40,
    fixLabel: 'Add a Redis Cache',
    fixExplain:
      'Redis stores the hottest 20% of answers in blazing-fast memory (<2ms). 95% of visitors get an instant reply without bothering the database!',
    unfixedNodes: [
      { id: 'c-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Traffic director', position: { x: 20, y: 120 } },
      { id: 'c-s', type: 'app_server', label: 'App Servers', sublabel: 'Scaled fine', position: { x: 270, y: 120 } },
      { id: 'c-d', type: 'sql_db', label: 'Database', sublabel: 'Slow disk reads', position: { x: 520, y: 120 }, overloads: true },
    ],
    unfixedEdges: [
      { id: 'ce1', source: 'c-lb', target: 'c-s', label: 'Balanced' },
      { id: 'ce2', source: 'c-s', target: 'c-d', label: 'Same lookup ×100K' },
    ],
    fixedNodes: [
      { id: 'cf-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Traffic director', position: { x: 10, y: 120 } },
      { id: 'cf-s', type: 'app_server', label: 'App Servers', sublabel: 'Ask cache first', position: { x: 255, y: 120 } },
      { id: 'cf-r', type: 'cache', label: 'Redis Cache', sublabel: 'Fast memory (<2ms)', position: { x: 515, y: 40 }, isNew: true },
      { id: 'cf-d', type: 'sql_db', label: 'Database', sublabel: 'Only 5% misses!', position: { x: 515, y: 205 } },
    ],
    fixedEdges: [
      { id: 'cfe1', source: 'cf-lb', target: 'cf-s', label: 'Route' },
      { id: 'cfe2', source: 'cf-s', target: 'cf-r', label: '95% Instant' },
      { id: 'cfe3', source: 'cf-s', target: 'cf-d', label: '5% Miss' },
    ],
  },
  {
    id: 'lesson-3-cdn',
    title: '3. Heavy Photos & Far-Away Users',
    subtitle: 'Why videos and images live on Object Storage + CDN.',
    analogy: 'If you live in Tokyo, shipping every bag of snacks from one factory in Texas takes forever. Keeping snacks in a Tokyo corner store (CDN) delivers them instantly!',
    plainExplanation:
      'Storing big photos inside your main Database slows backups and crawls across continents. Save files in Object Storage (S3) and serve copies globally from a CDN.',
    defaultLoad: 75,
    breakThreshold: 40,
    fixLabel: 'Add Object Storage + CDN',
    fixExplain:
      'Your App Server stops hauling heavy images, and users worldwide download photos from a nearby city server in ~25 milliseconds!',
    unfixedNodes: [
      { id: 'n-c', type: 'client', label: 'Global Users', sublabel: 'Far away', position: { x: 20, y: 120 } },
      { id: 'n-s', type: 'app_server', label: 'App Server', sublabel: 'Carrying 10MB files', position: { x: 280, y: 120 }, overloads: true },
      { id: 'n-d', type: 'sql_db', label: 'SQL DB', sublabel: 'Huge photo blobs', position: { x: 540, y: 120 }, overloads: true },
    ],
    unfixedEdges: [
      { id: 'ne1', source: 'n-c', target: 'n-s', label: 'Slow 10MB download' },
      { id: 'ne2', source: 'n-s', target: 'n-d', label: 'Read giant blob' },
    ],
    fixedNodes: [
      { id: 'nf-c', type: 'client', label: 'Global Users', sublabel: 'Fast nearby edge', position: { x: 10, y: 120 } },
      { id: 'nf-cdn', type: 'cdn', label: 'CDN Edge', sublabel: 'Copies worldwide', position: { x: 265, y: 40 }, isNew: true },
      { id: 'nf-obj', type: 'object_storage', label: 'Object Storage', sublabel: 'Warehouse (S3)', position: { x: 530, y: 40 }, isNew: true },
      { id: 'nf-s', type: 'app_server', label: 'App Server', sublabel: 'Tiny JSON only', position: { x: 265, y: 205 } },
    ],
    fixedEdges: [
      { id: 'nfe1', source: 'nf-c', target: 'nf-cdn', label: 'Photos (~25ms)' },
      { id: 'nfe2', source: 'nf-cdn', target: 'nf-obj', label: 'First copy' },
      { id: 'nfe3', source: 'nf-c', target: 'nf-s', label: 'Fast API' },
    ],
  },
  {
    id: 'lesson-4-queue',
    title: '4. Slow Tasks That Make Users Wait',
    subtitle: 'Decouple work with a Message Queue + Worker.',
    analogy: 'A waiter never stands by the stove waiting 15 minutes for your pasta to cook. They clip a ticket to the kitchen rail (Queue) and go help the next table!',
    plainExplanation:
      'Sending welcome emails, resizing videos, or pushing notifications to 10,000 followers takes seconds. If your API waits inline, every click freezes.',
    defaultLoad: 72,
    breakThreshold: 38,
    fixLabel: 'Add Message Queue + Worker',
    fixExplain:
      'The App Server drops the task into the Queue and replies "All set!" in 15ms. Background Workers chew through the jobs calmly — even if traffic spikes!',
    unfixedNodes: [
      { id: 'q-c', type: 'client', label: 'Users', sublabel: 'Clicking Upload', position: { x: 20, y: 120 } },
      { id: 'q-s', type: 'app_server', label: 'App Server', sublabel: 'Stuck waiting 10s', position: { x: 300, y: 120 }, overloads: true },
    ],
    unfixedEdges: [
      { id: 'qe1', source: 'q-c', target: 'q-s', label: 'Frozen spinner...' },
    ],
    fixedNodes: [
      { id: 'qf-c', type: 'client', label: 'Users', sublabel: 'Instant reply!', position: { x: 10, y: 120 } },
      { id: 'qf-s', type: 'app_server', label: 'App Server', sublabel: 'Clips ticket (15ms)', position: { x: 255, y: 120 } },
      { id: 'qf-mq', type: 'message_queue', label: 'Message Queue', sublabel: 'Ticket rail', position: { x: 500, y: 120 }, isNew: true },
      { id: 'qf-w', type: 'worker', label: 'Worker', sublabel: 'Cooks in background', position: { x: 740, y: 120 }, isNew: true },
    ],
    fixedEdges: [
      { id: 'qfe1', source: 'qf-c', target: 'qf-s', label: 'Fast reply!' },
      { id: 'qfe2', source: 'qf-s', target: 'qf-mq', label: 'Drop job' },
      { id: 'qfe3', source: 'qf-mq', target: 'qf-w', label: 'Process safely' },
    ],
  },
  {
    id: 'lesson-5-database',
    title: '5. When One Database Gets Too Full',
    subtitle: 'Read Replicas vs. Sharding in plain English.',
    analogy: 'Photocopying a master menu lets 50 diners read at once (Read Replicas). Splitting a giant A–Z phonebook into 4 binders lets 4 librarians store way more pages (Sharding).',
    plainExplanation:
      'Caches help repeat reads, yet eventually even unique queries and huge datasets outgrow one database machine.',
    defaultLoad: 80,
    breakThreshold: 45,
    fixLabel: 'Add Read Replicas / Shards',
    fixExplain:
      'Your main DB handles safe writes, while Read Replicas handle extra lookup traffic (or Shards split the data evenly across multiple machines).',
    unfixedNodes: [
      { id: 'd-s', type: 'app_server', label: 'App Servers', sublabel: 'Many servers', position: { x: 20, y: 120 } },
      { id: 'd-db', type: 'sql_db', label: '1 Giant DB', sublabel: 'Full disk & slow', position: { x: 310, y: 120 }, overloads: true },
    ],
    unfixedEdges: [
      { id: 'de1', source: 'd-s', target: 'd-db', label: 'All reads & writes' },
    ],
    fixedNodes: [
      { id: 'df-s', type: 'app_server', label: 'App Servers', sublabel: 'Splits R / W', position: { x: 10, y: 120 } },
      { id: 'df-p', type: 'sql_db', label: 'Primary DB', sublabel: 'Saves new writes', position: { x: 300, y: 40 } },
      { id: 'df-r', type: 'sql_db', label: 'Read Replicas', sublabel: 'Copied lookups', position: { x: 300, y: 205 }, isNew: true },
      { id: 'df-sh', type: 'nosql_db', label: 'Sharded DB', sublabel: 'A–M | N–Z split', position: { x: 580, y: 120 }, isNew: true },
    ],
    fixedEdges: [
      { id: 'dfe1', source: 'df-s', target: 'df-p', label: 'Writes' },
      { id: 'dfe2', source: 'df-s', target: 'df-r', label: 'Reads' },
      { id: 'dfe3', source: 'df-s', target: 'df-sh', label: 'Big scale' },
    ],
  },
  {
    id: 'lesson-6-realtime',
    title: '6. Instant Live Updates (Chat & Scores)',
    subtitle: 'Why WebSockets beat refreshing every second.',
    analogy: 'Checking your mailbox every 10 seconds to see if a friend wrote back is exhausting. A phone call (WebSocket) stays open so you hear them the second they speak!',
    plainExplanation:
      'For chat apps, live sports scores, and collaborative editing, opening a persistent two-way WebSocket saves millions of pointless "Any news yet?" requests.',
    defaultLoad: 78,
    breakThreshold: 35,
    fixLabel: 'Upgrade to WebSockets + Redis',
    fixExplain:
      'WebSocket servers keep live lines open, and Redis remembers which server holds your friend so messages cross seamlessly in milliseconds!',
    unfixedNodes: [
      { id: 'r-c', type: 'client', label: '100K Users', sublabel: '"Any news?" every 1s', position: { x: 20, y: 120 } },
      { id: 'r-s', type: 'app_server', label: 'REST Server', sublabel: '99% empty replies', position: { x: 300, y: 120 }, overloads: true },
    ],
    unfixedEdges: [
      { id: 're1', source: 'r-c', target: 'r-s', label: 'Poll ×100K/s' },
    ],
    fixedNodes: [
      { id: 'rf-c', type: 'client', label: '100K Users', sublabel: 'Open live line', position: { x: 10, y: 120 } },
      { id: 'rf-ws', type: 'websocket_server', label: 'WebSocket Fleet', sublabel: 'Push only on change', position: { x: 270, y: 120 }, isNew: true },
      { id: 'rf-r', type: 'cache', label: 'Redis Map', sublabel: 'Who is online?', position: { x: 540, y: 120 }, isNew: true },
    ],
    fixedEdges: [
      { id: 'rfe1', source: 'rf-c', target: 'rf-ws', label: 'Live pipe' },
      { id: 'rfe2', source: 'rf-ws', target: 'rf-r', label: 'Find friend' },
    ],
  },
];

function FitStage({ triggerKey }: { triggerKey: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.24, duration: 280 });
    });
    return () => cancelAnimationFrame(id);
  }, [triggerKey, fitView]);
  return null;
}

function formatUsersFromSlider(val: number): string {
  // Exponential curve: 1 -> 10, 50 -> ~1,000, 100 -> 100,000
  const num = Math.round(Math.pow(10, 1 + (val / 100) * 4));
  if (num >= 1000) return `${Math.round(num / 100) / 10}K visitors/sec`;
  return `${num} visitors/sec`;
}

export default function LearnPage() {
  const completedLessons = useWorkspaceStore((s) => s.completedLessons);
  const markLessonComplete = useWorkspaceStore((s) => s.markLessonComplete);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [activeIdx, setActiveIdx] = useState(0);
  const [loadSlider, setLoadSlider] = useState(PRIMER_LESSONS[0].defaultLoad);
  const [fixApplied, setFixApplied] = useState(false);

  const lesson = PRIMER_LESSONS[activeIdx];
  const isOverloaded = !fixApplied && loadSlider >= lesson.breakThreshold;

  useEffect(() => {
    setLoadSlider(lesson.defaultLoad);
    setFixApplied(false);
  }, [activeIdx, lesson.defaultLoad]);

  const nodes: SystemFlowNode[] = useMemo(() => {
    const src = fixApplied ? lesson.fixedNodes : lesson.unfixedNodes;
    return src.map((n) => {
      const meta = COMPONENT_CATALOG_MAP[n.type];
      const hot = !fixApplied && 'overloads' in n && n.overloads && isOverloaded;
      return {
        id: n.id,
        type: 'systemNode',
        position: n.position,
        draggable: false,
        selectable: false,
        connectable: false,
        data: {
          componentType: n.type,
          label: n.label,
          sublabel: hot ? 'Overwhelmed!' : n.sublabel ?? meta.defaultSublabel,
          tags: [],
          notes: '',
          isNew: fixApplied && 'isNew' in n ? Boolean(n.isNew) : false,
          status: hot ? 'bottleneck' : fixApplied ? 'healthy' : 'normal',
          latencyBadge: hot
            ? loadSlider > 82
              ? '~4s wait!'
              : 'Slow!'
            : fixApplied && loadSlider >= lesson.breakThreshold
            ? '< 20ms'
            : undefined,
        },
      };
    });
  }, [lesson, fixApplied, isOverloaded, loadSlider]);

  const edges: Edge[] = useMemo(() => {
    const src = fixApplied ? lesson.fixedEdges : lesson.unfixedEdges;
    const stroke = isOverloaded ? '#EF4444' : fixApplied ? '#10B981' : '#6366F1';
    return src.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      type: 'smoothstep',
      animated: true,
      className: isOverloaded
        ? 'edge-animated-congested'
        : fixApplied
        ? 'edge-animated-optimized'
        : 'edge-animated-normal',
      style: { stroke, strokeWidth: isOverloaded ? 2.4 : 1.9 },
      labelStyle: {
        fill: isOverloaded ? '#FCA5A5' : fixApplied ? '#6EE7B7' : '#C7D2FE',
        fontFamily: 'var(--font-jetbrains-mono), monospace',
        fontSize: 10,
        fontWeight: 600,
      },
      labelBgStyle: { fill: '#0E1118', fillOpacity: 0.94 },
      labelBgPadding: [5, 3] as [number, number],
      labelBgBorderRadius: 4,
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 14, height: 14 },
    }));
  }, [lesson, fixApplied, isOverloaded]);

  const doneCount = hasHydrated ? completedLessons.length : 0;
  const pct = Math.round((doneCount / PRIMER_LESSONS.length) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-16 pt-8 lg:px-6">
      {/* Calm Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Zero Prior Knowledge Needed · 5-Minute Interactive Primer</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            System Design 101
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-slate-400">
            Drag the traffic slider to break a simple app — then click the fix to watch each building block save it in real time.
          </p>
        </div>

        <div className="min-w-[180px] rounded-xl border border-slate-800 bg-[#12151D] px-4 py-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Primer Progress</span>
            <span className="font-mono font-semibold text-emerald-400">
              {doneCount}/{PRIMER_LESSONS.length}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Lesson Sidebar */}
        <aside className="space-y-2 lg:col-span-4">
          {PRIMER_LESSONS.map((l, idx) => {
            const active = idx === activeIdx;
            const done = hasHydrated && completedLessons.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition',
                  active
                    ? 'border-indigo-500/50 bg-[#171C28] shadow-sm'
                    : 'border-slate-800/80 bg-[#12151D] hover:border-slate-700 hover:bg-[#151923]'
                )}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                  ) : (
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px] font-semibold',
                        active
                          ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400'
                      )}
                    >
                      {idx + 1}
                    </span>
                  )}
                </div>
                <div>
                  <div className={cn('text-sm font-semibold', active ? 'text-white' : 'text-slate-200')}>
                    {l.title.replace(/^\d+\.\s*/, '')}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">{l.subtitle}</div>
                </div>
              </button>
            );
          })}

          <Link
            href="/problems/url-shortener"
            className="mt-3 flex items-center justify-between rounded-xl border border-indigo-500/35 bg-indigo-500/12 p-4 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20"
          >
            <span>Ready? Try #1 URL Shortener</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>

        {/* Right Interactive Lesson Stage */}
        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-800/90 bg-[#12151D] p-5">
            <h2 className="text-xl font-bold text-white">{lesson.title}</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-slate-300">
              {lesson.plainExplanation}
            </p>

            {/* Everyday Analogy Banner */}
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5">
              <Lightbulb className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-400" />
              <div className="text-[13px] leading-relaxed text-amber-100">
                <strong className="font-semibold text-amber-300">Everyday analogy: </strong>
                {lesson.analogy}
              </div>
            </div>

            {/* Interactive React Flow Playground */}
            <div className="relative mt-4 h-[300px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0B0D12]">
              <div className="pointer-events-none absolute left-3 top-3 z-20">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md',
                    isOverloaded
                      ? 'border-rose-500/50 bg-rose-950/85 text-rose-200'
                      : fixApplied
                      ? 'border-emerald-500/45 bg-emerald-950/85 text-emerald-200'
                      : 'border-slate-700 bg-slate-900/90 text-slate-200'
                  )}
                >
                  {isOverloaded ? (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      Overloaded! Visitors are waiting ~4 seconds
                    </>
                  ) : fixApplied ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      Smooth & fast! Visitors wait under 20ms
                    </>
                  ) : (
                    <>
                      <Users className="h-3.5 w-3.5 text-indigo-400" />
                      Healthy right now — drag the slider up to test!
                    </>
                  )}
                </span>
              </div>

              <ReactFlowProvider>
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={NODE_TYPES}
                  nodesDraggable={false}
                  nodesConnectable={false}
                  elementsSelectable={false}
                  zoomOnScroll={false}
                  panOnDrag={false}
                  fitView
                  proOptions={{ hideAttribution: true }}
                >
                  <Background
                    variant={BackgroundVariant.Dots}
                    gap={20}
                    size={1}
                    color={isOverloaded ? '#451a22' : '#242a38'}
                  />
                  <FitStage triggerKey={`${lesson.id}-${fixApplied}`} />
                </ReactFlow>
              </ReactFlowProvider>
            </div>

            {/* Traffic Slider + Try Fix Button */}
            <div className="mt-4 flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#0E1118] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="learn-traffic-slider" className="font-medium text-slate-300">
                    Simulate Traffic Load
                  </label>
                  <span
                    className={cn(
                      'font-mono font-semibold',
                      isOverloaded ? 'text-rose-400' : 'text-emerald-300'
                    )}
                  >
                    {formatUsersFromSlider(loadSlider)}
                  </span>
                </div>
                <input
                  id="learn-traffic-slider"
                  name="trafficLoad"
                  type="range"
                  min={5}
                  max={100}
                  value={loadSlider}
                  onChange={(e) => setLoadSlider(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-indigo-500"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                  <span>10/s (quiet)</span>
                  <span>1K/s (busy)</span>
                  <span>100K/s (viral!)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !fixApplied;
                  setFixApplied(next);
                  if (next) markLessonComplete(lesson.id);
                }}
                className={cn(
                  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition',
                  fixApplied
                    ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:bg-indigo-500'
                )}
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>{fixApplied ? 'Reset to Simple App' : lesson.fixLabel}</span>
              </button>
            </div>

            {/* What Just Happened Explanation */}
            {fixApplied && (
              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-[13px] leading-relaxed text-emerald-100">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <strong className="font-semibold text-emerald-300">Why that worked: </strong>
                  {lesson.fixExplain}
                </div>
              </div>
            )}

            {/* Next Lesson Nav */}
            <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
              <button
                type="button"
                onClick={() => setActiveIdx((p) => Math.max(0, p - 1))}
                disabled={activeIdx === 0}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-40"
              >
                ← Previous
              </button>

              {activeIdx < PRIMER_LESSONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    markLessonComplete(lesson.id);
                    setActiveIdx((p) => p + 1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  Next Lesson
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Link
                  href="/problems/url-shortener"
                  onClick={() => markLessonComplete(lesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  Start Building #1 URL Shortener
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  Globe,
  GraduationCap,
  Lightbulb,
  Search,
  Sparkles,
  Users,
  Wrench,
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
import { getProblemBySlug, PROBLEMS } from '@/data/problems';
import { getProblemLessonPlan } from '@/data/problemLessonBuilder';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import type { SystemFlowNode } from '@/lib/grading/types';
import { cn, getDifficultyBadgeClasses } from '@/lib/utils';

const NODE_TYPES = { systemNode: CustomSystemNode };

function FitStage({ triggerKey }: { triggerKey: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 280 });
    });
    return () => cancelAnimationFrame(id);
  }, [triggerKey, fitView]);
  return null;
}

function formatUsers(val: number): string {
  const num = Math.round(Math.pow(10, 1 + (val / 100) * 4));
  if (num >= 1000) return `${Math.round(num / 100) / 10}K/sec`;
  return `${num}/sec`;
}

function LearnHubInner() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get('problem');

  const completedLessons = useWorkspaceStore((s) => s.completedLessons);
  const markLessonComplete = useWorkspaceStore((s) => s.markLessonComplete);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug && getProblemBySlug(initialSlug) ? initialSlug : 'url-shortener'
  );
  const [search, setSearch] = useState('');
  const [loadSlider, setLoadSlider] = useState(72);
  const [fixApplied, setFixApplied] = useState(false);

  useEffect(() => {
    if (initialSlug && getProblemBySlug(initialSlug)) {
      setSelectedSlug(initialSlug);
    }
  }, [initialSlug]);

  useEffect(() => {
    setFixApplied(false);
    setLoadSlider(72);
  }, [selectedSlug]);

  const problem = getProblemBySlug(selectedSlug) ?? PROBLEMS[0];
  const plan = useMemo(() => getProblemLessonPlan(problem), [problem]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        String(p.order) === q
      );
    });
  }, [search]);

  const isOverloaded = !fixApplied && loadSlider >= 45;

  // Build interactive simple vs fixed diagram customized for THIS problem!
  const simNodes: SystemFlowNode[] = useMemo(() => {
    const fixMeta = COMPONENT_CATALOG_MAP[plan.scaleSlider.fixType];
    if (!fixApplied) {
      return [
        {
          id: 'l-c',
          type: 'systemNode',
          position: { x: 10, y: 115 },
          draggable: false,
          selectable: false,
          connectable: false,
          data: { componentType: 'client', label: 'Users', sublabel: formatUsers(loadSlider), tags: [], notes: '', status: 'normal' },
        },
        {
          id: 'l-app',
          type: 'systemNode',
          position: { x: 310, y: 115 },
          draggable: false,
          selectable: false,
          connectable: false,
          data: {
            componentType: 'app_server',
            label: `1 ${problem.shortTitle} Server`,
            sublabel: isOverloaded ? 'Jammed!' : 'Handling fine',
            tags: [],
            notes: '',
            status: isOverloaded ? 'bottleneck' : 'normal',
            latencyBadge: isOverloaded ? 'Slow (~3s)!' : undefined,
          },
        },
        {
          id: 'l-db',
          type: 'systemNode',
          position: { x: 610, y: 115 },
          draggable: false,
          selectable: false,
          connectable: false,
          data: {
            componentType: 'sql_db',
            label: '1 Database',
            sublabel: isOverloaded ? 'Overwhelmed!' : 'Disk reads',
            tags: [],
            notes: '',
            status: isOverloaded ? 'bottleneck' : 'normal',
            latencyBadge: isOverloaded ? 'Full!' : undefined,
          },
        },
      ];
    }

    return [
      {
        id: 'f-c',
        type: 'systemNode',
        position: { x: 10, y: 115 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: { componentType: 'client', label: 'Users', sublabel: formatUsers(loadSlider), tags: [], notes: '', status: 'healthy' },
      },
      {
        id: 'f-app',
        type: 'systemNode',
        position: { x: 290, y: 115 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: { componentType: 'app_server', label: `${problem.shortTitle} API`, sublabel: 'Scaled Fleet', tags: [], notes: '', status: 'healthy', latencyBadge: '< 20ms' },
      },
      {
        id: 'f-fix',
        type: 'systemNode',
        position: { x: 585, y: 30 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: {
          componentType: plan.scaleSlider.fixType,
          label: fixMeta.label,
          sublabel: 'Relieves pressure!',
          tags: [],
          notes: '',
          status: 'healthy',
          isNew: true,
        },
      },
      {
        id: 'f-db',
        type: 'systemNode',
        position: { x: 585, y: 195 },
        draggable: false,
        selectable: false,
        connectable: false,
        data: { componentType: 'sql_db', label: 'Database', sublabel: 'Calm & safe', tags: [], notes: '', status: 'healthy' },
      },
    ];
  }, [problem, plan, fixApplied, isOverloaded, loadSlider]);

  const simEdges: Edge[] = useMemo(() => {
    const stroke = isOverloaded ? '#EF4444' : fixApplied ? '#10B981' : '#6366F1';
    const cls = isOverloaded
      ? 'edge-animated-congested'
      : fixApplied
      ? 'edge-animated-optimized'
      : 'edge-animated-normal';
    const pairs = fixApplied
      ? [
          { id: 'e1', source: 'f-c', target: 'f-app', label: 'Requests' },
          { id: 'e2', source: 'f-app', target: 'f-fix', label: 'Fast path!' },
          { id: 'e3', source: 'f-app', target: 'f-db', label: 'Only misses' },
        ]
      : [
          { id: 'e1', source: 'l-c', target: 'l-app', label: isOverloaded ? 'Traffic flood!' : 'Requests' },
          { id: 'e2', source: 'l-app', target: 'l-db', label: isOverloaded ? 'Jammed!' : 'Lookup' },
        ];
    return pairs.map((e) => ({
      ...e,
      type: 'smoothstep',
      animated: true,
      className: cls,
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
  }, [isOverloaded, fixApplied]);

  const studiedCount = hasHydrated ? completedLessons.length : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 pb-16 pt-7 lg:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Customized Per-Problem Primer · Basics First</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Learn Before You Build
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-slate-400">
            Pick any of the 60 questions. First we explain <strong>only the building blocks it uses</strong> — then we break down what the question is actually asking.
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#12151D] px-4 py-2.5 text-xs">
          <span className="text-slate-400">Lessons explored: </span>
          <span className="font-mono font-bold text-emerald-400">{studiedCount}</span>
        </div>
      </div>

      {/* Main Split: Problem Picker + Customized 2-Part Lesson */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Choose Any Question */}
        <aside className="flex h-[760px] flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#12151D] lg:col-span-4">
          <div className="border-b border-slate-800 p-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Choose a Question to Learn
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                id="learn-problem-search"
                name="learnProblemSearch"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 60 problems..."
                className="w-full rounded-lg border border-slate-800 bg-[#0D1017] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-800/60 overflow-y-auto">
            {filteredProblems.map((p) => {
              const active = p.slug === problem.slug;
              const done = hasHydrated && completedLessons.includes(`prob-${p.slug}`);
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition',
                    active ? 'bg-indigo-500/15' : 'hover:bg-slate-800/40'
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-slate-500">{p.order}.</span>
                      <span
                        className={cn(
                          'truncate text-xs font-medium',
                          active ? 'text-indigo-200' : 'text-slate-200'
                        )}
                      >
                        {p.shortTitle}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    <span
                      className={cn(
                        'rounded border px-1.5 py-0.5 text-[9.5px] font-medium',
                        getDifficultyBadgeClasses(p.difficulty)
                      )}
                    >
                      {p.difficulty}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Customized Basics-First Lesson for Selected Problem */}
        <section className="space-y-5 lg:col-span-8">
          {/* Intro Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#141A29] to-[#12151D] p-6">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold',
                  getDifficultyBadgeClasses(problem.difficulty)
                )}
              >
                {problem.difficulty}
              </span>
              <span className="text-xs text-slate-400">Real-world apps: {plan.likeApps}</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              #{problem.order} {problem.title}
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-slate-200">
              {plan.oneSentenceGoal}
            </p>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-[13px] leading-relaxed text-amber-100">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong className="font-semibold text-amber-300">{plan.everydayAnalogyTitle}: </strong>
                {plan.everydayAnalogy}
              </span>
            </div>
          </div>

          {/* Part A: Basics You Need First */}
          <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#12151D] p-5">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-emerald-400">
                Part A · The Basics You Need First
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-white">
                Only {plan.neededBlocks.length} concepts power this problem
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {plan.neededBlocks.map((block) => {
                const meta = COMPONENT_CATALOG_MAP[block.type];
                return (
                  <div key={block.type} className="rounded-xl bg-[#0D1017] p-3.5">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-lg border',
                          meta.borderClass,
                          meta.bgClass,
                          meta.textClass
                        )}
                      >
                        <ComponentIcon type={block.type} className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-sm font-semibold text-white">{block.label}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{block.what}</p>
                    <p className="mt-1.5 text-[11.5px] text-indigo-300">
                      <strong>Here:</strong> {block.whyThisProblemNeedsIt}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Part B: Understand This Actual Problem */}
          <div className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#12151D] p-5">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-indigo-400">
                Part B · Understand the Actual Question
              </span>
              <h3 className="mt-0.5 text-lg font-semibold text-white">
                What data we save & what requests happen
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#0D1017] p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                  <Database className="h-3.5 w-3.5" />
                  Core Data (Plain English)
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  {plan.coreEntities.map((e) => (
                    <li key={e.name}>
                      <strong className="text-slate-100">{e.name}:</strong> {e.fields}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#0D1017] p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                  <Globe className="h-3.5 w-3.5" />
                  Main Actions
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  {plan.simpleRequests.map((r, i) => (
                    <li key={i}>
                      <span className="mr-1.5 rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-indigo-300">
                        {r.method}
                      </span>
                      {r.plainResult}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Traffic Slider for THIS problem */}
            <div className="relative h-[265px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0B0D12]">
              <div className="pointer-events-none absolute left-3 top-3 z-20">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md',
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
                      {plan.scaleSlider.overloadedMessage}
                    </>
                  ) : fixApplied ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      {plan.scaleSlider.healthyMessage}
                    </>
                  ) : (
                    <>
                      <Users className="h-3.5 w-3.5 text-indigo-400" />
                      Slide traffic up to see what breaks
                    </>
                  )}
                </span>
              </div>

              <ReactFlowProvider>
                <ReactFlow
                  nodes={simNodes}
                  edges={simEdges}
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
                  <FitStage triggerKey={`${problem.slug}-${fixApplied}`} />
                </ReactFlow>
              </ReactFlowProvider>
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-[#0D1017] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="custom-learn-slider" className="text-slate-300">
                    Traffic Load on {problem.shortTitle}
                  </label>
                  <span className={cn('font-mono font-semibold', isOverloaded ? 'text-rose-400' : 'text-emerald-300')}>
                    {formatUsers(loadSlider)}
                  </span>
                </div>
                <input
                  id="custom-learn-slider"
                  name="customTrafficSlider"
                  type="range"
                  min={5}
                  max={100}
                  value={loadSlider}
                  onChange={(e) => setLoadSlider(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-indigo-500"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !fixApplied;
                  setFixApplied(next);
                  if (next) markLessonComplete(`prob-${problem.slug}`);
                }}
                className={cn(
                  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition',
                  fixApplied
                    ? 'border border-slate-700 bg-slate-800 text-slate-200'
                    : 'bg-indigo-600 text-white hover:bg-indigo-500'
                )}
              >
                <Wrench className="h-3.5 w-3.5" />
                {fixApplied ? 'Show Simple Setup' : plan.scaleSlider.fixButtonLabel}
              </button>
            </div>

            {fixApplied && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs leading-relaxed text-emerald-100">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{plan.scaleSlider.fixExplain}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
              <Link
                href="/discussions"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-indigo-300"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Still confused? Check Common Q&A
              </Link>
              <Link
                href={`/problems/${problem.slug}`}
                onClick={() => markLessonComplete(`prob-${problem.slug}`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Ready — Open #{problem.order} {problem.shortTitle}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-56px)] items-center justify-center bg-[#0B0D12] text-sm text-slate-500">
          Loading lesson...
        </div>
      }
    >
      <LearnHubInner />
    </Suspense>
  );
}

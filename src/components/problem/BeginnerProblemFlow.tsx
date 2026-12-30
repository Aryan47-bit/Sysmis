'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  Globe,
  GraduationCap,
  HelpCircle,
  History,
  Lightbulb,
  PlayCircle,
  Wrench,
  AlertCircle,
} from 'lucide-react';
import type {
  GradingResult,
  SubmissionRecord,
  SystemDesignProblem,
} from '@/lib/grading/types';
import { getProblemLessonPlan } from '@/data/problemLessonBuilder';
import { getCommonQuestionsForProblem } from '@/data/commonQuestions';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { VisualExplainer } from '@/components/problem/VisualExplainer';
import { EditorialTab } from '@/components/problem/EditorialTab';
import { SubmissionsTab } from '@/components/problem/SubmissionsTab';
import { SystemCanvas } from '@/components/canvas/SystemCanvas';
import { DesignScratchpad } from '@/components/canvas/DesignScratchpad';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn, getDifficultyBadgeClasses } from '@/lib/utils';
import type {
  ScratchpadState,
  SystemFlowEdge,
  SystemFlowNode,
  SystemNodeData,
} from '@/lib/grading/types';

type BeginnerStep = 'learn' | 'understand' | 'walkthrough' | 'build';

interface BeginnerProblemFlowProps {
  problem: SystemDesignProblem;
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
  scratchpad: ScratchpadState;
  latestResult: GradingResult | null;
  submissions: SubmissionRecord[];
  isEvaluating: boolean;
  onNodesChangeAll: (nodes: SystemFlowNode[]) => void;
  onEdgesChangeAll: (edges: SystemFlowEdge[]) => void;
  onAddNode: (node: SystemFlowNode) => void;
  onUpdateNodeData: (nodeId: string, patch: Partial<SystemNodeData>) => void;
  onRemoveNode: (nodeId: string) => void;
  onUpdateEdgeLabel: (edgeId: string, label: string) => void;
  onRemoveEdge: (edgeId: string) => void;
  onScratchpadField: (field: keyof ScratchpadState, value: string) => void;
  onResetCanvas: () => void;
  onLoadStarter: () => void;
  onAutoLayout: () => void;
  onSubmit: () => void;
  onRestoreCanvas: (submissionId: string) => void;
  onInspectSubmission: (sub: SubmissionRecord) => void;
  initialStep?: BeginnerStep;
}

const STEPS: Array<{
  key: BeginnerStep;
  num: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'learn', num: '1', label: 'Learn the Basics', icon: GraduationCap },
  { key: 'understand', num: '2', label: 'Understand Question', icon: BookOpen },
  { key: 'walkthrough', num: '3', label: 'Visual Walkthrough', icon: PlayCircle },
  { key: 'build', num: '4', label: 'Build & Check', icon: Wrench },
];

export function BeginnerProblemFlow(props: BeginnerProblemFlowProps) {
  const { problem, submissions, latestResult } = props;
  const setExperienceMode = useWorkspaceStore((s) => s.setExperienceMode);

  const [step, setStep] = useState<BeginnerStep>(props.initialStep ?? 'learn');
  const [checkedBlocks, setCheckedBlocks] = useState<string[]>([]);
  const [scratchpadCollapsed, setScratchpadCollapsed] = useState(true);
  const [drawerPanel, setDrawerPanel] = useState<'none' | 'solution' | 'history'>('none');

  const plan = getProblemLessonPlan(problem);
  const relatedFaqs = getCommonQuestionsForProblem(problem).slice(0, 2);

  const toggleBlock = (key: string) => {
    setCheckedBlocks((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col bg-[#0B0D12]">
      {/* Clean Guided Stepper Bar */}
      <div className="shrink-0 border-b border-slate-800/85 bg-[#0F121A] px-4 py-2.5 lg:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:text-white"
              title="Back to Problems"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold text-white">
                  #{problem.order} {problem.shortTitle}
                </span>
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    getDifficultyBadgeClasses(problem.difficulty)
                  )}
                >
                  {problem.difficulty}
                </span>
              </div>
              <div className="hidden truncate text-[11px] text-slate-400 sm:block">
                Like {plan.likeApps}
              </div>
            </div>
          </div>

          {/* 4-Step Guided Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStep(s.key)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition whitespace-nowrap',
                    active
                      ? 'bg-indigo-500/20 text-indigo-100 ring-1 ring-indigo-500/45'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-4.5 w-4.5 items-center justify-center rounded-full font-mono text-[10px] font-bold',
                      active
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800 text-slate-400'
                    )}
                  >
                    {s.num}
                  </span>
                  <Icon className="hidden h-3.5 w-3.5 sm:block" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick switch to full IDE */}
          <button
            type="button"
            onClick={() => setExperienceMode('interview')}
            className="hidden rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 transition hover:text-slate-100 xl:block"
            title="Switch to classic dense split-pane Interview IDE"
          >
            Classic Split IDE
          </button>
        </div>
      </div>

      {/* STEP 1: Learn the Basics FOR THIS QUESTION */}
      {step === 'learn' && (
        <div className="flex-1 overflow-y-auto px-4 py-8 lg:px-6">
          <div className="mx-auto max-w-4xl space-y-7">
            <div className="rounded-3xl border border-slate-800/90 bg-gradient-to-br from-[#141A29] via-[#12151D] to-[#10131B] p-6 sm:p-8">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                <GraduationCap className="h-3.5 w-3.5" />
                Step 1 of 4 · Learn Only What You Need Here
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {problem.title}
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-slate-200">
                {plan.oneSentenceGoal}
              </p>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <div className="text-xs font-semibold text-amber-300">
                    {plan.everydayAnalogyTitle}
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-amber-50/95">
                    {plan.everydayAnalogy}
                  </p>
                </div>
              </div>
            </div>

            {/* Only the 3-5 Building Blocks Needed */}
            <section className="space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    The {plan.neededBlocks.length} Building Blocks Used in This Problem
                  </h2>
                  <p className="text-xs text-slate-400">
                    Read each card once — we’ll hide the other irrelevant blocks when you open the canvas.
                  </p>
                </div>
                <span className="font-mono text-xs text-emerald-400">
                  {checkedBlocks.length}/{plan.neededBlocks.length} got it
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {plan.neededBlocks.map((block) => {
                  const meta = COMPONENT_CATALOG_MAP[block.type];
                  const done = checkedBlocks.includes(block.type);
                  return (
                    <button
                      key={block.type}
                      type="button"
                      onClick={() => toggleBlock(block.type)}
                      className={cn(
                        'flex h-full flex-col rounded-2xl border p-4 text-left transition',
                        done
                          ? 'border-emerald-500/45 bg-emerald-950/15'
                          : 'border-slate-800/90 bg-[#12151D] hover:border-indigo-500/45'
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border',
                              meta.borderClass,
                              meta.bgClass,
                              meta.textClass
                            )}
                          >
                            <ComponentIcon type={block.type} className="h-4 w-4" />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-white">{block.label}</h3>
                            <span className="text-[10.5px] text-slate-400">
                              {meta.defaultSublabel}
                            </span>
                          </div>
                        </div>
                        <CheckCircle2
                          className={cn(
                            'h-4.5 w-4.5 shrink-0 transition',
                            done ? 'text-emerald-400' : 'text-slate-700'
                          )}
                        />
                      </div>

                      <p className="mt-3 text-[13px] leading-relaxed text-slate-200">
                        {block.what}
                      </p>
                      <p className="mt-2 rounded-lg bg-amber-500/8 px-2.5 py-1.5 text-[12px] text-amber-200">
                        <strong className="text-amber-300">Analogy:</strong> {block.analogy}
                      </p>
                      <p className="mt-2.5 text-[12px] leading-relaxed text-indigo-200">
                        <strong className="text-indigo-300">Why {problem.shortTitle} needs it:</strong>{' '}
                        {block.whyThisProblemNeedsIt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Related Common Questions */}
            {relatedFaqs.length > 0 && (
              <section className="rounded-2xl border border-slate-800/80 bg-[#12151D] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <HelpCircle className="h-3.5 w-3.5 text-indigo-400" />
                    Common Questions About This Pattern
                  </span>
                  <Link href="/discussions" className="text-xs text-indigo-400 hover:underline">
                    See all FAQ →
                  </Link>
                </div>
                <div className="space-y-3">
                  {relatedFaqs.map((faq) => (
                    <div key={faq.id} className="rounded-xl bg-[#0D1017] p-3.5">
                      <div className="text-xs font-semibold text-white">{faq.question}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {faq.shortAnswer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="flex items-center justify-between pt-2">
              <Link
                href={`/learn?problem=${problem.slug}`}
                className="text-xs font-medium text-slate-400 hover:text-indigo-300"
              >
                Open interactive traffic simulator in Learn tab →
              </Link>
              <button
                type="button"
                onClick={() => setStep('understand')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Next: Understand the Question
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Understand the Question (Hello Interview Flow) */}
      {step === 'understand' && (
        <div className="flex-1 overflow-y-auto px-4 py-8 lg:px-6">
          <div className="mx-auto max-w-4xl space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Step 2 of 4 · Hello Interview Framework
              </span>
              <h1 className="mt-1 text-2xl font-bold text-white">
                What is this question actually asking?
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Before drawing any boxes, get clear on just three things: features, data we save, and requests.
              </p>
            </div>

            {/* 1. What users can do */}
            <section className="rounded-2xl border border-slate-800 bg-[#12151D] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                1. What users should be able to do
              </h2>
              <ul className="space-y-2.5">
                {plan.whatUsersDo.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14px] text-slate-200">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 2. Core Entities (Plain English!) */}
            <section className="rounded-2xl border border-slate-800 bg-[#12151D] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Database className="h-4 w-4 text-sky-400" />
                2. What simple things our app needs to remember
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {plan.coreEntities.map((ent) => (
                  <div key={ent.name} className="rounded-xl bg-[#0D1017] p-3.5">
                    <div className="text-sm font-semibold text-sky-300">{ent.name}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{ent.fields}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Simple Requests */}
            <section className="rounded-2xl border border-slate-800 bg-[#12151D] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Globe className="h-4 w-4 text-indigo-400" />
                3. How the user’s phone talks to our server
              </h2>
              <div className="space-y-2.5">
                {plan.simpleRequests.map((req, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-1.5 rounded-xl bg-[#0D1017] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono text-[10.5px] font-bold text-indigo-300">
                        {req.method}
                      </span>
                      <span className="font-mono text-xs text-slate-200">{req.endpoint}</span>
                    </div>
                    <span className="text-xs text-slate-300">{req.plainResult}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. The One Hard Part */}
            <section className="flex items-start gap-3 rounded-2xl border border-rose-500/25 bg-rose-950/15 p-5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <h2 className="text-sm font-semibold text-rose-200">
                  4. The main catch (why this is a system design question)
                </h2>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate-200">
                  {plan.coreChallenge}
                </p>
              </div>
            </section>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep('learn')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Basics
              </button>
              <button
                type="button"
                onClick={() => setStep('walkthrough')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Next: Visual Walkthrough
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Full-Width Visual Walkthrough (ByteByteGo Scale from Zero) */}
      {step === 'walkthrough' && (
        <div className="flex-1 overflow-y-auto px-4 py-6 lg:px-6">
          <div className="mx-auto max-w-5xl space-y-5">
            <div className="rounded-3xl border border-slate-800/90 bg-[#12151D] p-2">
              <VisualExplainer problem={problem} />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setStep('understand')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Question
              </button>
              <button
                type="button"
                onClick={() => setStep('build')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Now Build It Yourself
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Focused, Calm Canvas Builder */}
      {step === 'build' && (
        <div className="relative flex flex-1 min-h-0 flex-col">
          {/* Tiny Secondary Controls Strip */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-800/70 bg-[#0D1017] px-4 py-1.5 text-[11px]">
            <div className="flex items-center gap-3 text-slate-400">
              <span>
                Showing only the <strong className="text-emerald-300">{plan.recommendedPaletteTypes.length} blocks</strong> needed for {problem.shortTitle} (you can reveal all 15 anytime).
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerPanel((v) => (v === 'solution' ? 'none' : 'solution'))}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition',
                  drawerPanel === 'solution'
                    ? 'bg-indigo-500/20 text-indigo-200'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                )}
              >
                <BookOpen className="h-3 w-3" />
                Solution Notes
              </button>
              <button
                type="button"
                onClick={() => setDrawerPanel((v) => (v === 'history' ? 'none' : 'history'))}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition',
                  drawerPanel === 'history'
                    ? 'bg-indigo-500/20 text-indigo-200'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                )}
              >
                <History className="h-3 w-3" />
                History ({submissions.length})
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-0">
            <SystemCanvas
              problem={problem}
              nodes={props.nodes}
              edges={props.edges}
              latestResult={latestResult}
              recommendedTypes={plan.recommendedPaletteTypes}
              isEvaluating={props.isEvaluating}
              onNodesChangeAll={props.onNodesChangeAll}
              onEdgesChangeAll={props.onEdgesChangeAll}
              onAddNode={props.onAddNode}
              onUpdateNodeData={props.onUpdateNodeData}
              onRemoveNode={props.onRemoveNode}
              onUpdateEdgeLabel={props.onUpdateEdgeLabel}
              onRemoveEdge={props.onRemoveEdge}
              onResetCanvas={props.onResetCanvas}
              onLoadStarter={props.onLoadStarter}
              onAutoLayout={props.onAutoLayout}
              onSubmit={props.onSubmit}
            />

            {/* Optional Slide-over for Solution Notes / History */}
            {drawerPanel !== 'none' && (
              <div className="absolute inset-y-0 right-0 z-30 flex w-full max-w-lg flex-col border-l border-slate-800 bg-[#0F121A] shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {drawerPanel === 'solution' ? 'Reference Solution' : 'Past Attempts'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerPanel('none')}
                    className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {drawerPanel === 'solution' ? (
                    <EditorialTab problem={problem} />
                  ) : (
                    <SubmissionsTab
                      submissions={submissions}
                      onRestoreCanvas={props.onRestoreCanvas}
                      onInspectSubmission={props.onInspectSubmission}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Optional Scratchpad (Collapsed by Default!) */}
          <div
            className={cn(
              'shrink-0 border-t border-slate-800/85 transition-all',
              scratchpadCollapsed ? 'h-9' : 'h-48'
            )}
          >
            <DesignScratchpad
              scratchpad={props.scratchpad}
              problemTitle={problem.title}
              collapsed={scratchpadCollapsed}
              onToggleCollapse={() => setScratchpadCollapsed((v) => !v)}
              onChangeField={props.onScratchpadField}
            />
          </div>
        </div>
      )}
    </div>
  );
}

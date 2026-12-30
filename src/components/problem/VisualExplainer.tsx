'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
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
import type {
  SystemDesignProblem,
  SystemFlowNode,
  VisualStep,
} from '@/lib/grading/types';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { diffVisualSteps, humanizeMetricsBadge } from '@/data/beginnerGuides';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { GlossaryText } from '@/components/ui/GlossaryText';
import { cn } from '@/lib/utils';

type ExplainerMode = 'bottleneck' | 'solution';

const NODE_TYPES = { systemNode: CustomSystemNode };

function FitViewOnStepChange({ stepKey }: { stepKey: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.24, duration: 280 });
    });
    return () => cancelAnimationFrame(id);
  }, [stepKey, fitView]);
  return null;
}

function VisualStageInner({
  step,
  prevStep,
  mode,
  isBeginner,
}: {
  step: VisualStep;
  prevStep: VisualStep | null;
  mode: ExplainerMode;
  isBeginner: boolean;
}) {
  const diff = useMemo(
    () => diffVisualSteps(prevStep, step, mode),
    [prevStep, step, mode]
  );

  const nodes: SystemFlowNode[] = useMemo(
    () =>
      step.nodes.map((n) => {
        const meta = COMPONENT_CATALOG_MAP[n.type];
        return {
          id: n.id,
          type: 'systemNode',
          position: {
            x: Math.round(n.position.x * 1.42),
            y: Math.round(n.position.y * 1.1),
          },
          draggable: false,
          selectable: false,
          connectable: false,
          data: {
            componentType: n.type,
            label: n.label,
            sublabel: n.sublabel ?? meta.defaultSublabel,
            tags: [],
            notes: '',
            status: n.status ?? 'normal',
            latencyBadge: n.latencyBadge,
            isNew: diff.newNodeIds.has(n.id),
          },
        };
      }),
    [step.nodes, diff.newNodeIds]
  );

  const edges: Edge[] = useMemo(
    () =>
      step.edges.map((e) => {
        const ts = e.trafficStatus ?? 'normal';
        const stroke =
          ts === 'congested' ? '#EF4444' : ts === 'optimized' ? '#10B981' : '#6366F1';
        const className =
          e.animated !== false
            ? ts === 'congested'
              ? 'edge-animated-congested'
              : ts === 'optimized'
              ? 'edge-animated-optimized'
              : 'edge-animated-normal'
            : undefined;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          type: 'smoothstep',
          animated: e.animated !== false,
          className,
          style: {
            stroke,
            strokeWidth: ts === 'congested' ? 2.4 : 1.9,
          },
          labelStyle: {
            fill:
              ts === 'congested'
                ? '#FCA5A5'
                : ts === 'optimized'
                ? '#6EE7B7'
                : '#C7D2FE',
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            fontSize: 10,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: '#0E1118',
            fillOpacity: 0.94,
          },
          labelBgPadding: [5, 3] as [number, number],
          labelBgBorderRadius: 4,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: stroke,
            width: 14,
            height: 14,
          },
        };
      }),
    [step.edges]
  );

  const hasBottleneck = step.nodes.some((n) => n.status === 'bottleneck');
  const isErrorLike =
    hasBottleneck ||
    (mode === 'bottleneck' &&
      /fail|error|drift|lost|broken|risk|saturat|slow|lag|spike/i.test(step.metricsBadge));
  const isMixedSolution = mode === 'solution' && hasBottleneck;
  const badgeText = isBeginner
    ? humanizeMetricsBadge(step.metricsBadge, mode === 'bottleneck', hasBottleneck)
    : step.metricsBadge;
  const stepKey = `${mode}-${step.stepNumber}`;

  return (
    <div className="space-y-3">
      <div className="relative h-[330px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0D12]">
        {/* Floating Metrics Badge */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md shadow-lg',
              isMixedSolution
                ? 'border-amber-500/40 bg-amber-950/85 text-amber-100'
                : isErrorLike
                ? 'border-rose-500/45 bg-rose-950/85 text-rose-200'
                : mode === 'solution'
                ? 'border-emerald-500/40 bg-emerald-950/85 text-emerald-200'
                : 'border-indigo-500/40 bg-indigo-950/85 text-indigo-200'
            )}
          >
            {isMixedSolution ? (
              <Sparkles className="h-3 w-3 text-amber-400" />
            ) : isErrorLike ? (
              <AlertTriangle className="h-3 w-3 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            )}
            <span className={cn(!isBeginner && 'font-mono text-[10.5px]')}>
              {badgeText}
            </span>
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-2.5 right-3 z-20 rounded-md bg-slate-900/85 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-slate-400">
          Step {step.stepNumber}
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={true}
          zoomOnScroll={false}
          zoomOnDoubleClick={false}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color={hasBottleneck && mode === 'bottleneck' ? '#3f1d24' : '#242a38'}
          />
          <FitViewOnStepChange stepKey={stepKey} />
        </ReactFlow>
      </div>

      {/* What Just Changed? Banner */}
      <div className="flex items-start gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/8 px-3.5 py-2 text-xs text-indigo-200">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
        <span>
          <strong className="font-semibold text-indigo-100">What just changed? </strong>
          {diff.summary}
        </span>
      </div>
    </div>
  );
}

interface VisualExplainerProps {
  problem: SystemDesignProblem;
}

export function VisualExplainer({ problem }: VisualExplainerProps) {
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  const [mode, setMode] = useState<ExplainerMode>('bottleneck');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps =
    mode === 'bottleneck'
      ? problem.visualExplanation.problemOverviewSteps
      : problem.visualExplanation.solutionWalkthroughSteps;

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];
  const prevStep = safeIdx > 0 ? steps[safeIdx - 1] : null;

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [problem.slug, mode]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  if (!currentStep) return null;

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            {isBeginner ? 'See How It Works (Step by Step)' : 'Interactive Visual Explanation'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isBeginner
              ? 'First watch what goes wrong when lots of people visit — then switch to "How to Fix It".'
              : 'Toggle between why naive architectures collapse under load and how each distributed primitive resolves the bottleneck.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0D1017] p-1">
          <button
            type="button"
            onClick={() => setMode('bottleneck')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all',
              mode === 'bottleneck'
                ? 'border border-rose-500/35 bg-rose-500/15 text-rose-200'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            )}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{isBeginner ? 'Why It Breaks' : 'Core Bottleneck'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('solution')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all',
              mode === 'solution'
                ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isBeginner ? 'How to Fix It' : 'Solution Walkthrough'}</span>
          </button>
        </div>
      </div>

      {/* Read-only React Flow Stage */}
      <ReactFlowProvider>
        <VisualStageInner
          step={currentStep}
          prevStep={prevStep}
          mode={mode}
          isBeginner={isBeginner}
        />
      </ReactFlowProvider>

      {/* Step Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#141822] px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition',
              isPlaying
                ? 'bg-indigo-500/25 text-indigo-200'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
            )}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              className={cn(
                'h-7 min-w-[28px] rounded-md px-2 font-mono text-[11px] font-semibold transition',
                idx === safeIdx
                  ? mode === 'bottleneck'
                    ? 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-500/50'
                    : 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-500/50'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              )}
            >
              {s.stepNumber}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
          }}
          disabled={safeIdx >= steps.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Step Narrative Card */}
      <div
        className={cn(
          'rounded-2xl border p-4',
          mode === 'bottleneck'
            ? 'border-rose-500/25 bg-rose-950/15'
            : 'border-emerald-500/25 bg-emerald-950/15'
        )}
      >
        <div
          className={cn(
            'mb-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider',
            mode === 'bottleneck' ? 'text-rose-400' : 'text-emerald-400'
          )}
        >
          Step {currentStep.stepNumber} of {steps.length}
        </div>
        <h3 className="text-[15px] font-semibold text-white">{currentStep.title}</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-200">
          <GlossaryText text={currentStep.description} enableTooltips={isBeginner} />
        </p>
      </div>
    </div>
  );
}

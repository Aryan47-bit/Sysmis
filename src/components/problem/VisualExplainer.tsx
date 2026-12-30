'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type {
  SystemDesignProblem,
  SystemFlowNode,
  VisualStep,
} from '@/lib/grading/types';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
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

function VisualStageInner({ step, mode }: { step: VisualStep; mode: ExplainerMode }) {
  const nodes: SystemFlowNode[] = useMemo(
    () =>
      step.nodes.map((n) => {
        const meta = COMPONENT_CATALOG_MAP[n.type];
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
            sublabel: n.sublabel ?? meta.defaultSublabel,
            tags: [],
            notes: '',
            status: n.status ?? 'normal',
            latencyBadge: n.latencyBadge,
          },
        };
      }),
    [step.nodes]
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
            fill: ts === 'congested' ? '#FCA5A5' : ts === 'optimized' ? '#6EE7B7' : '#C7D2FE',
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            fontSize: 10,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: '#0E0E12',
            fillOpacity: 0.92,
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
  const stepKey = `${mode}-${step.stepNumber}`;

  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-zinc-800/90 bg-[#08080A]">
      {/* Floating Metrics Badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium backdrop-blur-md shadow-lg',
            hasBottleneck
              ? 'border-rose-500/45 bg-rose-950/80 text-rose-200'
              : mode === 'solution'
              ? 'border-emerald-500/40 bg-emerald-950/80 text-emerald-200'
              : 'border-indigo-500/40 bg-indigo-950/80 text-indigo-200'
          )}
        >
          {hasBottleneck ? (
            <AlertTriangle className="h-3 w-3 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
          )}
          {step.metricsBadge}
        </span>
      </div>

      {/* Stage Mode Watermark */}
      <div className="pointer-events-none absolute bottom-2.5 right-3 z-20 rounded border border-zinc-800 bg-zinc-950/85 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-zinc-500">
        Read-Only Simulation · Step {step.stepNumber}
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
          gap={18}
          size={1}
          color={hasBottleneck ? '#3f1d24' : '#27272a'}
        />
        <FitViewOnStepChange stepKey={stepKey} />
      </ReactFlow>
    </div>
  );
}

interface VisualExplainerProps {
  problem: SystemDesignProblem;
}

export function VisualExplainer({ problem }: VisualExplainerProps) {
  const [mode, setMode] = useState<ExplainerMode>('bottleneck');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps =
    mode === 'bottleneck'
      ? problem.visualExplanation.problemOverviewSteps
      : problem.visualExplanation.solutionWalkthroughSteps;

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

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
    <div className="space-y-4 p-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            Interactive Visual Explanation
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Toggle between why naive architectures collapse under load and how each distributed primitive resolves the bottleneck.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-zinc-800 bg-[#0D0D11] p-1">
          <button
            onClick={() => setMode('bottleneck')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all',
              mode === 'bottleneck'
                ? 'border border-rose-500/35 bg-rose-500/15 text-rose-200 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            )}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Core Bottleneck</span>
          </button>
          <button
            onClick={() => setMode('solution')}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all',
              mode === 'solution'
                ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-200 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Solution Walkthrough</span>
          </button>
        </div>
      </div>

      {/* Read-only React Flow Stage */}
      <ReactFlowProvider>
        <VisualStageInner step={currentStep} mode={mode} />
      </ReactFlowProvider>

      {/* Step Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/90 bg-[#0E0E12] px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <button
            onClick={() => setIsPlaying((p) => !p)}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
              isPlaying
                ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
            )}
            title={isPlaying ? 'Pause walkthrough' : 'Auto-play steps'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center gap-1.5">
          {steps.map((s, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={s.stepNumber}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
                className={cn(
                  'h-7 min-w-[28px] rounded-md border px-2 font-mono text-[11px] font-semibold transition-all',
                  active
                    ? mode === 'bottleneck'
                      ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                      : 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                    : 'border-zinc-800 bg-zinc-900/70 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
                )}
                title={`Step ${s.stepNumber}: ${s.title}`}
              >
                {s.stepNumber}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            setIsPlaying(false);
            setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
          }}
          disabled={safeIdx >= steps.length - 1}
          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Step Narrative Card */}
      <div
        className={cn(
          'rounded-xl border p-4 transition-colors',
          mode === 'bottleneck'
            ? 'border-rose-500/25 bg-rose-950/15'
            : 'border-emerald-500/25 bg-emerald-950/15'
        )}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <span
            className={cn(
              'font-mono text-[10.5px] font-semibold uppercase tracking-wider',
              mode === 'bottleneck' ? 'text-rose-400' : 'text-emerald-400'
            )}
          >
            Step {currentStep.stepNumber} of {steps.length} ·{' '}
            {mode === 'bottleneck' ? 'Failure Analysis' : 'Architecture Upgrade'}
          </span>
        </div>
        <h3 className="text-[14.5px] font-semibold text-white">
          {currentStep.title}
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-300">
          {currentStep.description}
        </p>
      </div>

      {/* Full Step Outline List */}
      <div className="space-y-1.5">
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">
          All Steps in {mode === 'bottleneck' ? 'Core Bottleneck' : 'Solution Walkthrough'}
        </div>
        {steps.map((s, idx) => (
          <button
            key={s.stepNumber}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(idx);
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-xs transition',
              idx === safeIdx
                ? 'border-zinc-700 bg-zinc-800/80 text-zinc-100'
                : 'border-zinc-800/60 bg-[#0D0D11] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            )}
          >
            <span className="font-mono text-[11px] font-semibold text-zinc-500">
              0{s.stepNumber}
            </span>
            <span className="flex-1 truncate font-medium">{s.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

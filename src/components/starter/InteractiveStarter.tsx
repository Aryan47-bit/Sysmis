'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Background,
  BackgroundVariant,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { STARTER_LEVELS, type StarterDiagramNode } from '@/data/starterLevels';
import { CustomSystemNode } from '@/components/canvas/CustomSystemNode';
import { ComponentIcon } from '@/components/ui/ComponentIcon';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn } from '@/lib/utils';

// Dotted [ ? ] Blank Slot Node for Fill-in-the-Blank levels!
function BlankSlotNode({ data }: { data: { label: string; sublabel: string } }) {
  return (
    <div className="relative">
      <Handle id="left" type="target" position={Position.Left} className="!-left-[5px]" />
      <Handle id="right" type="source" position={Position.Right} className="!-right-[5px]" />
      <div className="flex min-w-[154px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-400/80 bg-indigo-500/10 px-4 py-3.5 text-center shadow-[0_0_24px_rgba(99,102,241,0.2)]">
        <span className="font-mono text-2xl font-bold leading-none text-indigo-300">
          {data.label}
        </span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-indigo-200/80">
          {data.sublabel}
        </span>
      </div>
    </div>
  );
}

const NODE_TYPES = {
  systemNode: CustomSystemNode,
  blankSlot: BlankSlotNode,
};

function FitOnChange({ triggerKey }: { triggerKey: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      fitView({ padding: 0.28, duration: 300 });
    });
    return () => cancelAnimationFrame(id);
  }, [triggerKey, fitView]);
  return null;
}

interface InteractiveStarterProps {
  onBrowseAll: () => void;
}

export function InteractiveStarter({ onBrowseAll }: InteractiveStarterProps) {
  const completedStarterLevels = useWorkspaceStore((s) => s.completedStarterLevels);
  const markStarterLevelComplete = useWorkspaceStore((s) => s.markStarterLevelComplete);
  const setSkipStarterOnStartup = useWorkspaceStore((s) => s.setSkipStarterOnStartup);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);

  const [levelIdx, setLevelIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pickedWrongId, setPickedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const level = STARTER_LEVELS[levelIdx];

  useEffect(() => {
    setSolved(false);
    setPickedWrongId(null);
    setFeedback(null);
  }, [levelIdx]);

  const nodes: Node[] = useMemo(() => {
    const src: StarterDiagramNode[] = solved ? level.afterNodes : level.beforeNodes;
    return src.map((n) => {
      if (n.isBlank) {
        return {
          id: n.id,
          type: 'blankSlot',
          position: { x: n.x, y: n.y - 8 },
          draggable: false,
          selectable: false,
          connectable: false,
          data: { label: '?', sublabel: 'Pick below' },
        };
      }
      const meta = COMPONENT_CATALOG_MAP[n.type];
      return {
        id: n.id,
        type: 'systemNode',
        position: { x: n.x, y: n.y },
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
          latencyBadge: n.badge,
          isNew: n.isNew,
        },
      };
    });
  }, [level, solved]);

  const edges: Edge[] = useMemo(() => {
    const src = solved ? level.afterEdges : level.beforeEdges;
    return src.map((e) => {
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
        style: { stroke, strokeWidth: st === 'congested' ? 2.5 : 2 },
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
    });
  }, [level, solved]);

  const handlePickOption = (optId: string) => {
    const opt = level.options.find((o) => o.id === optId);
    if (!opt || solved) return;
    setFeedback(opt.reaction);
    if (opt.isCorrect) {
      setSolved(true);
      setPickedWrongId(null);
      markStarterLevelComplete(level.id);
    } else {
      setPickedWrongId(opt.id);
    }
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl py-8 text-center">
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/25 via-[#12151D] to-[#12151D] p-8 sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Trophy className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            You just learned 80% of System Design.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-slate-300">
            Seriously — almost every big interview question is just combining the 6 simple ideas you just clicked through.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {STARTER_LEVELS.map((l) => (
              <span
                key={l.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                {l.learnedConcept}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/problems/url-shortener"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Try #1 URL Shortener
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={onBrowseAll}
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-medium text-slate-100 transition hover:bg-slate-800"
            >
              Browse all 60 problems
            </button>
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                setLevelIdx(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Play again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const doneCount = hasHydrated ? completedStarterLevels.length : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top Level Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {STARTER_LEVELS.map((l, idx) => {
            const isDone = hasHydrated && completedStarterLevels.includes(l.id);
            const active = idx === levelIdx;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setLevelIdx(idx)}
                className={cn(
                  'flex h-8 min-w-[32px] items-center justify-center rounded-full px-2.5 text-xs font-semibold transition',
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDone
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/35'
                    : 'bg-[#161A25] text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                )}
                title={`Level ${l.number}: ${l.shortTitle}`}
              >
                {isDone && !active ? <CheckCircle2 className="h-3.5 w-3.5" /> : l.number}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-400">
            Level {level.number} of {STARTER_LEVELS.length} ·{' '}
            <span className="text-emerald-400">{doneCount} unlocked</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setSkipStarterOnStartup(true);
              onBrowseAll();
            }}
            className="rounded-lg border border-slate-800 bg-[#161A25] px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
          >
            Don&apos;t show this screen again
          </button>
        </div>
      </div>

      {/* Single Calm Play Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-800/90 bg-[#12151D] p-6 shadow-xl sm:p-8">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-400">
          {level.mode === 'fill-blank' ? 'Fill the blank' : 'Pick the fix'}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[28px]">
          {level.storyTitle}
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-300">
          {level.storyLine}
        </p>

        {/* Live Animated Visual Stage */}
        <div className="relative mt-5 h-[225px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0D12]">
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
                color={solved ? '#16382b' : '#262d3f'}
              />
              <FitOnChange triggerKey={`${level.id}-${solved}`} />
            </ReactFlow>
          </ReactFlowProvider>
        </div>

        {/* Question Prompt & 3 Big Tappable Options */}
        {!solved ? (
          <div className="mt-5 space-y-3">
            <div className="text-sm font-semibold text-white">{level.prompt}</div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {level.options.map((opt) => {
                const isWrong = pickedWrongId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickOption(opt.id)}
                    className={cn(
                      'flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition',
                      isWrong
                        ? 'border-rose-500/50 bg-rose-950/25 text-rose-100'
                        : 'border-slate-700/80 bg-[#171B26] text-slate-100 hover:-translate-y-0.5 hover:border-indigo-400/70 hover:bg-[#1C2130]'
                    )}
                  >
                    {opt.iconType && (
                      <span className="mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800/90 text-indigo-300">
                        <ComponentIcon type={opt.iconType} className="h-4 w-4" />
                      </span>
                    )}
                    <span className="text-sm font-semibold leading-snug">{opt.label}</span>
                    <span className="text-xs text-slate-400">{opt.subtext}</span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-2.5 text-sm text-rose-200">
                {feedback} Try another one!
              </div>
            )}
          </div>
        ) : (
          /* Celebratory Concept Reveal */
          <div className="mt-5 space-y-4 rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Unlocked: {level.learnedConcept}
                </div>
                <p className="mt-1 text-[14.5px] font-medium text-white">{feedback}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-emerald-100/85">
                  {level.learnedTakeaway}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20 pt-3">
              <Link
                href={`/problems/${level.practiceSlug}`}
                className="text-xs font-medium text-emerald-300 hover:underline"
              >
                See it in a real question →
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (levelIdx < STARTER_LEVELS.length - 1) {
                    setLevelIdx((i) => i + 1);
                  } else {
                    setFinished(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                {levelIdx < STARTER_LEVELS.length - 1
                  ? `Next Level (${levelIdx + 2}/${STARTER_LEVELS.length})`
                  : 'Finish!'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quiet secondary escape hatch */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
        <button
          type="button"
          onClick={onBrowseAll}
          className="underline decoration-slate-700 underline-offset-4 transition hover:text-slate-200"
        >
          Skip ahead — browse all 60 problems &amp; streaks
        </button>
        <span>·</span>
        <Link
          href="/what-is-system-design"
          className="underline decoration-slate-700 underline-offset-4 transition hover:text-slate-200"
        >
          5-slide picture story
        </Link>
      </div>
    </div>
  );
}

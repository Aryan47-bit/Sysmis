'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react';
import {
  CheckCircle2,
  Compass,
  LayoutGrid,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ComponentType,
  GradingResult,
  SystemDesignProblem,
  SystemEdgeData,
  SystemFlowEdge,
  SystemFlowNode,
  SystemNodeData,
} from '@/lib/grading/types';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { cn, generateId } from '@/lib/utils';
import { CustomSystemNode } from './CustomSystemNode';
import { ComponentPalette } from './ComponentPalette';
import { NodeInspectorModal } from './NodeInspectorModal';

const NODE_TYPES = { systemNode: CustomSystemNode };
const EDGE_LABEL_PRESETS = ['HTTP', 'Sync RPC', 'Async Event', 'Read/Write', 'Cache Lookup', 'Lua Atomic', 'WSS'];

interface SystemCanvasInnerProps {
  problem: SystemDesignProblem;
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
  latestResult: GradingResult | null;
  recommendedTypes?: ComponentType[];
  isEvaluating: boolean;
  onNodesChangeAll: (nodes: SystemFlowNode[]) => void;
  onEdgesChangeAll: (edges: SystemFlowEdge[]) => void;
  onAddNode: (node: SystemFlowNode) => void;
  onUpdateNodeData: (nodeId: string, patch: Partial<SystemNodeData>) => void;
  onRemoveNode: (nodeId: string) => void;
  onUpdateEdgeLabel: (edgeId: string, label: string) => void;
  onRemoveEdge: (edgeId: string) => void;
  onResetCanvas: () => void;
  onLoadStarter: () => void;
  onAutoLayout: () => void;
  onSubmit: () => void;
}

function SystemCanvasInner({
  problem,
  nodes,
  edges,
  latestResult,
  recommendedTypes,
  isEvaluating,
  onNodesChangeAll,
  onEdgesChangeAll,
  onAddNode,
  onUpdateNodeData,
  onRemoveNode,
  onUpdateEdgeLabel,
  onRemoveEdge,
  onResetCanvas,
  onLoadStarter,
  onAutoLayout,
  onSubmit,
}: SystemCanvasInnerProps) {
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const [inspectNodeId, setInspectNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [edgeDraftLabel, setEdgeDraftLabel] = useState('');
  const [guidedOpen, setGuidedOpen] = useState(true);
  const [mobileTipDismissed, setMobileTipDismissed] = useState(false);

  const inspectedNode = useMemo(
    () => nodes.find((n) => n.id === inspectNodeId) ?? null,
    [nodes, inspectNodeId]
  );
  const selectedEdge = useMemo(
    () => edges.find((e) => e.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId]
  );

  // Detect live orphans & direct Client->Storage anti-patterns for instant on-canvas highlighting
  const canvasDiagnostics = useMemo(() => {
    const orphanIds = new Set<string>();
    const badEdgeIds = new Set<string>();
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const connected = new Set<string>();

    for (const e of edges) {
      connected.add(e.source);
      connected.add(e.target);
      const s = nodeById.get(e.source);
      const t = nodeById.get(e.target);
      if (
        s?.data.componentType === 'client' &&
        t &&
        (t.data.componentType === 'sql_db' ||
          t.data.componentType === 'nosql_db' ||
          t.data.componentType === 'cache')
      ) {
        badEdgeIds.add(e.id);
      }
    }

    // Highlight disconnected nodes whenever we have 2+ nodes and at least a submission or live build
    if (nodes.length >= 2 && (latestResult || edges.length >= 1)) {
      for (const n of nodes) {
        if (!connected.has(n.id)) orphanIds.add(n.id);
      }
    }

    return { orphanIds, badEdgeIds };
  }, [nodes, edges, latestResult]);

  // Compute Guided Next Step from positive deterministic rules
  const guidedState = useMemo(() => {
    const positiveRules = problem.deterministicRules.filter((r) => !r.isAntiPattern);
    const presentTypes = new Set(nodes.map((n) => n.data.componentType));
    const corpus = nodes
      .map((n) => [n.data.label, n.data.sublabel ?? '', ...(n.data.tags ?? []), n.data.notes ?? ''].join(' '))
      .join(' ')
      .toLowerCase();

    let completed = 0;
    let nextRule: (typeof positiveRules)[number] | null = null;
    let suggestedAdd: ComponentType | null = null;

    for (const r of positiveRules) {
      const c = r.check;
      let ok = false;
      const targets = [
        ...(c.targetComponent ? [c.targetComponent] : []),
        ...(c.targetComponents ?? []),
      ];

      if (c.type === 'has_component') {
        ok = targets.some((t) => presentTypes.has(t));
      } else if (c.type === 'edge_exists') {
        const hasSrc =
          (!c.sourceComponent && !c.sourceComponents) ||
          [...(c.sourceComponent ? [c.sourceComponent] : []), ...(c.sourceComponents ?? [])].some((t) =>
            presentTypes.has(t)
          );
        const hasTgt = targets.some((t) => presentTypes.has(t));
        // Simple live edge/presence indicator
        const resultMatch = latestResult?.passedCriteria.some((p) => p.ruleId === r.id);
        ok = Boolean(resultMatch) || (hasSrc && hasTgt && edges.length >= nodes.length - 1);
      } else if (c.type === 'node_metadata_keyword') {
        ok = (c.keywords ?? []).some((kw) => corpus.includes(kw.toLowerCase()));
      } else if (c.type === 'scratchpad_keyword') {
        ok = Boolean(latestResult?.passedCriteria.some((p) => p.ruleId === r.id));
      }

      if (ok) {
        completed++;
      } else if (!nextRule) {
        nextRule = r;
        // Only suggest adding a component required directly by THIS nextRule
        if (
          (c.type === 'has_component' || c.type === 'edge_exists') &&
          targets.length > 0 &&
          !targets.some((t) => presentTypes.has(t))
        ) {
          suggestedAdd = targets[0];
        }
      }
    }

    return { total: positiveRules.length, completed, nextRule, suggestedAdd };
  }, [problem.deterministicRules, nodes, edges, latestResult]);

  const createNodeAt = useCallback(
    (type: ComponentType, position: { x: number; y: number }) => {
      const meta = COMPONENT_CATALOG_MAP[type];
      if (!meta) return;
      const newNode: SystemFlowNode = {
        id: generateId(type),
        type: 'systemNode',
        position,
        data: {
          componentType: type,
          label: meta.label,
          sublabel: meta.defaultSublabel,
          tags: [],
          notes: '',
        },
      };
      onAddNode(newNode);
    },
    [onAddNode]
  );

  const handleQuickAdd = useCallback(
    (type: ComponentType) => {
      const bounds = wrapperRef.current?.getBoundingClientRect();
      const centerX = bounds ? bounds.left + bounds.width * 0.55 : 500;
      const centerY = bounds ? bounds.top + bounds.height * 0.45 : 300;
      const jitter = (nodes.length % 5) * 28;
      const pos = screenToFlowPosition({ x: centerX + jitter, y: centerY + jitter - 32 });
      createNodeAt(type, pos);
    },
    [nodes.length, screenToFlowPosition, createNodeAt]
  );

  const onNodesChange = useCallback(
    (changes: NodeChange<SystemFlowNode>[]) => {
      onNodesChangeAll(applyNodeChanges(changes, nodes));
    },
    [nodes, onNodesChangeAll]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange<SystemFlowEdge>[]) => {
      onEdgesChangeAll(applyEdgeChanges(changes, edges));
    },
    [edges, onEdgesChangeAll]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const targetNode = nodes.find((n) => n.id === connection.target);
      const defaultLabel =
        targetNode?.data.componentType === 'message_queue'
          ? 'Async Event'
          : targetNode?.data.componentType === 'cache'
          ? 'Cache Lookup'
          : targetNode?.data.componentType === 'websocket_server'
          ? 'WSS'
          : 'HTTP';

      const newEdge: SystemFlowEdge = {
        ...connection,
        id: generateId('edge'),
        type: 'smoothstep',
        animated: true,
        label: defaultLabel,
        data: { trafficStatus: 'normal', protocol: defaultLabel } as SystemEdgeData,
        style: { stroke: '#6366F1', strokeWidth: 1.85 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#6366F1',
          width: 14,
          height: 14,
        },
      } as SystemFlowEdge;

      onEdgesChangeAll(addEdge(newEdge, edges));
    },
    [nodes, edges, onEdgesChangeAll]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/sysmis-component') as ComponentType;
      if (!type || !COMPONENT_CATALOG_MAP[type]) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      createNodeAt(type, position);
    },
    [screenToFlowPosition, createNodeAt]
  );

  // Inject on-canvas visual highlights for orphans without mutating persisted store data
  const displayNodes: SystemFlowNode[] = useMemo(
    () =>
      nodes.map((n) => {
        if (!canvasDiagnostics.orphanIds.has(n.id)) return n;
        return {
          ...n,
          data: {
            ...n.data,
            issueHint: 'Connect me!',
          },
        };
      }),
    [nodes, canvasDiagnostics.orphanIds]
  );

  const styledEdges: SystemFlowEdge[] = useMemo(
    () =>
      edges.map((e) => {
        const isBad = canvasDiagnostics.badEdgeIds.has(e.id);
        const stroke = isBad ? '#EF4444' : e.selected ? '#A5B4FC' : '#6366F1';
        return {
          ...e,
          type: e.type || 'smoothstep',
          animated: e.animated ?? true,
          label: isBad ? 'Unsafe direct link!' : e.label,
          className: isBad ? 'edge-animated-congested' : 'edge-animated-normal',
          style: {
            stroke,
            strokeWidth: isBad ? 2.6 : e.selected ? 2.4 : 1.85,
          },
          labelStyle: {
            fill: isBad ? '#FCA5A5' : '#E4E4E7',
            fontFamily: 'var(--font-jetbrains-mono), monospace',
            fontSize: 10,
            fontWeight: isBad ? 700 : 500,
          },
          labelBgStyle: {
            fill: isBad ? '#2A0F14' : '#12151D',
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
    [edges, canvasDiagnostics.badEdgeIds]
  );

  const handleAutoLayout = () => {
    onAutoLayout();
    requestAnimationFrame(() => {
      setTimeout(() => fitView({ padding: 0.22, duration: 300 }), 40);
    });
  };

  const handleLoadStarter = () => {
    onLoadStarter();
    requestAnimationFrame(() => {
      setTimeout(() => fitView({ padding: 0.24, duration: 300 }), 40);
    });
  };

  const handleEdgeClick = (_: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setEdgeDraftLabel(typeof edge.label === 'string' ? edge.label : '');
  };

  const showGuidedBanner = isBeginner && guidedOpen && guidedState.total > 0;

  return (
    <div className="flex h-full flex-col bg-[#0B0D12]">
      {/* Top Canvas Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-800/85 bg-[#0F121A] px-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={handleLoadStarter}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700 whitespace-nowrap"
          >
            <Sparkles className="h-3 w-3 text-indigo-400" />
            <span>Starter Template</span>
          </button>

          <button
            type="button"
            onClick={handleAutoLayout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white whitespace-nowrap"
          >
            <LayoutGrid className="h-3 w-3" />
            <span className="hidden sm:inline">Arrange</span>
          </button>

          <button
            type="button"
            onClick={onResetCanvas}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 transition hover:text-rose-300 whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden md:inline">Clear</span>
          </button>

          {isBeginner && (
            <button
              type="button"
              onClick={() => setGuidedOpen((v) => !v)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition whitespace-nowrap',
                guidedOpen
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              )}
              title="Toggle step-by-step beginner coach"
            >
              <Compass className="h-3 w-3" />
              <span className="hidden lg:inline">Guide</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isEvaluating}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(99,102,241,0.3)] transition hover:bg-indigo-500 disabled:opacity-60 whitespace-nowrap"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Checking...</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Check Design</span>
            </>
          )}
        </button>
      </div>

      {/* Guided Step-by-Step Coach Bar (Beginner Mode) */}
      {showGuidedBanner && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/35 via-[#111821] to-[#12151D] px-3.5 py-2 text-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            {guidedState.nextRule ? (
              <>
                <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  {guidedState.completed}/{guidedState.total}
                </span>
                <span className="truncate text-slate-200">
                  <strong className="text-emerald-200">Next goal:</strong>{' '}
                  {guidedState.nextRule.failFeedback}
                </span>
              </>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Looks ready! Click <strong>Check Design</strong> to get your full score breakdown.
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {guidedState.nextRule && guidedState.suggestedAdd && (
              <button
                type="button"
                onClick={() => handleQuickAdd(guidedState.suggestedAdd!)}
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600/25 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-500/40 transition hover:bg-emerald-600/35"
              >
                <Plus className="h-3 w-3" />
                Add {COMPONENT_CATALOG_MAP[guidedState.suggestedAdd].shortLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setGuidedOpen(false)}
              className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
              aria-label="Hide guide"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Docked Palette + React Flow Canvas Row */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <ComponentPalette
          onQuickAdd={handleQuickAdd}
          recommendedTypes={recommendedTypes}
        />

        <div
          ref={wrapperRef}
          className="relative flex-1 min-w-0 min-h-0"
          onDragOver={onDragOver}
          onDrop={onDrop}
        >
          {!mobileTipDismissed && (
            <div className="absolute left-2 right-2 top-2 z-20 flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-950/85 px-3 py-1.5 text-[11px] text-amber-100 backdrop-blur-sm sm:hidden">
              <span>Tip: Dragging and wiring nodes works best on desktop or tablet.</span>
              <button
                type="button"
                onClick={() => setMobileTipDismissed(true)}
                className="shrink-0 rounded p-0.5 text-amber-200/80 hover:text-white"
                aria-label="Dismiss mobile tip"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {nodes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#12151D]/90 px-6 py-5 text-center backdrop-blur-sm">
                <p className="text-sm font-medium text-slate-200">Start with a simple flow</p>
                <p className="mt-1 text-xs text-slate-400">
                  Drag blocks from the left or click{' '}
                  <span className="text-indigo-400">Starter Template</span> above.
                </p>
              </div>
            </div>
          )}

          {selectedEdge && (
            <div className="absolute right-3 top-3 z-30 flex flex-col gap-2 rounded-xl border border-slate-700 bg-[#131722]/95 p-3 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Connection Label
                </span>
                <button
                  onClick={() => setSelectedEdgeId(null)}
                  className="text-slate-400 hover:text-white"
                  aria-label="Close edge editor"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  id="edge-label-input"
                  name="edgeLabel"
                  aria-label="Edge label"
                  type="text"
                  value={edgeDraftLabel}
                  onChange={(e) => setEdgeDraftLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onUpdateEdgeLabel(selectedEdge.id, edgeDraftLabel.trim());
                      setSelectedEdgeId(null);
                    }
                  }}
                  placeholder="e.g., Sync HTTP"
                  className="w-36 rounded-md border border-slate-700 bg-[#0B0D12] px-2 py-1 font-mono text-[11px] text-slate-100 focus:border-indigo-500/60 focus:outline-none"
                />
                <button
                  onClick={() => {
                    onUpdateEdgeLabel(selectedEdge.id, edgeDraftLabel.trim());
                    setSelectedEdgeId(null);
                  }}
                  className="rounded-md bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-indigo-500"
                >
                  Set
                </button>
                <button
                  onClick={() => {
                    onRemoveEdge(selectedEdge.id);
                    setSelectedEdgeId(null);
                  }}
                  className="rounded-md border border-rose-500/35 bg-rose-500/10 p-1 text-rose-300 hover:bg-rose-500/20"
                  title="Delete edge"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex max-w-[230px] flex-wrap gap-1">
                {EDGE_LABEL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      onUpdateEdgeLabel(selectedEdge.id, preset);
                      setSelectedEdgeId(null);
                    }}
                    className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-mono text-[9.5px] text-slate-400 hover:border-indigo-500/40 hover:text-slate-100"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          <ReactFlow
            nodes={displayNodes}
            edges={styledEdges}
            nodeTypes={NODE_TYPES}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => {
              setSelectedEdgeId(null);
              setInspectNodeId(node.id);
            }}
            onEdgeClick={handleEdgeClick}
            onPaneClick={() => setSelectedEdgeId(null)}
            snapToGrid
            snapGrid={[16, 16]}
            fitView
            fitViewOptions={{ padding: 0.24 }}
            deleteKeyCode={['Backspace', 'Delete']}
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1.1} color="#232a3b" />
            <Controls position="bottom-left" className="!mb-2.5 !ml-2.5" />
            <MiniMap
              position="bottom-right"
              style={{ width: 132, height: 84 }}
              className="!mb-2.5 !mr-2.5 hidden sm:block"
              nodeColor={(n) => {
                const t = (n.data as SystemNodeData)?.componentType;
                return COMPONENT_CATALOG_MAP[t]?.accentHex ?? '#6366F1';
              }}
              maskColor="rgba(11, 13, 18, 0.72)"
              pannable
              zoomable
            />
          </ReactFlow>

          <NodeInspectorModal
            node={inspectedNode}
            onClose={() => setInspectNodeId(null)}
            onSave={onUpdateNodeData}
            onDelete={onRemoveNode}
          />
        </div>
      </div>
    </div>
  );
}

export function SystemCanvas(props: SystemCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <SystemCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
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
  addEdge,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type Edge,
} from '@xyflow/react';
import {
  LayoutGrid,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ComponentType,
  SystemDesignProblem,
  SystemEdgeData,
  SystemFlowEdge,
  SystemFlowNode,
  SystemNodeData,
} from '@/lib/grading/types';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { generateId } from '@/lib/utils';
import { CustomSystemNode } from './CustomSystemNode';
import { ComponentPalette } from './ComponentPalette';
import { NodeInspectorModal } from './NodeInspectorModal';

const NODE_TYPES = { systemNode: CustomSystemNode };
const EDGE_LABEL_PRESETS = ['HTTP', 'Sync RPC', 'Async Event', 'Read/Write', 'Cache Lookup', 'Lua Atomic', 'WSS'];

interface SystemCanvasInnerProps {
  problem: SystemDesignProblem;
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const [inspectNodeId, setInspectNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [edgeDraftLabel, setEdgeDraftLabel] = useState('');

  const inspectedNode = useMemo(
    () => nodes.find((n) => n.id === inspectNodeId) ?? null,
    [nodes, inspectNodeId]
  );

  const selectedEdge = useMemo(
    () => edges.find((e) => e.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId]
  );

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
      const centerX = bounds ? bounds.left + bounds.width * 0.56 : 500;
      const centerY = bounds ? bounds.top + bounds.height * 0.45 : 300;
      const jitter = (nodes.length % 5) * 28;
      const pos = screenToFlowPosition({ x: centerX + jitter, y: centerY + jitter - 40 });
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

  const styledEdges: SystemFlowEdge[] = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        type: e.type || 'smoothstep',
        animated: e.animated ?? true,
        className: 'edge-animated-normal',
        style: {
          stroke: e.selected ? '#A5B4FC' : '#6366F1',
          strokeWidth: e.selected ? 2.4 : 1.85,
        },
        labelStyle: {
          fill: '#E4E4E7',
          fontFamily: 'var(--font-jetbrains-mono), monospace',
          fontSize: 10,
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: '#111116',
          fillOpacity: 0.92,
        },
        labelBgPadding: [5, 3] as [number, number],
        labelBgBorderRadius: 4,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: e.selected ? '#A5B4FC' : '#6366F1',
          width: 14,
          height: 14,
        },
      })),
    [edges]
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
      setTimeout(() => fitView({ padding: 0.25, duration: 300 }), 40);
    });
  };

  const handleEdgeClick = (_: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setEdgeDraftLabel(typeof edge.label === 'string' ? edge.label : '');
  };

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      {/* Top Canvas Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-zinc-800/90 bg-[#0E0E12] px-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={handleLoadStarter}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-indigo-500/45 hover:bg-zinc-800 whitespace-nowrap"
            title={`Load starter diagram for ${problem.shortTitle}`}
          >
            <Sparkles className="h-3 w-3 text-indigo-400" />
            <span>Load Starter Template</span>
          </button>

          <button
            onClick={handleAutoLayout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white whitespace-nowrap"
            title="Arrange nodes left-to-right automatically"
          >
            <LayoutGrid className="h-3 w-3" />
            <span className="hidden sm:inline">Auto-Layout</span>
          </button>

          <button
            onClick={onResetCanvas}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300 whitespace-nowrap"
            title="Clear all nodes and edges"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <span className="ml-1 hidden rounded border border-zinc-800/90 bg-[#141419] px-2 py-0.5 font-mono text-[10px] text-zinc-500 xl:inline">
            {nodes.length} nodes · {edges.length} edges
          </span>
        </div>

        <button
          onClick={onSubmit}
          disabled={isEvaluating}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(99,102,241,0.35)] transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Evaluating...</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Submit Architecture</span>
            </>
          )}
        </button>
      </div>

      {/* React Flow Canvas Area */}
      <div
        ref={wrapperRef}
        className="relative flex-1 min-h-0"
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <ComponentPalette onQuickAdd={handleQuickAdd} />

        {/* Empty Canvas Helper Hint */}
        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pl-48">
            <div className="rounded-xl border border-dashed border-zinc-700/80 bg-[#111115]/90 px-6 py-5 text-center backdrop-blur-sm">
              <p className="text-sm font-medium text-zinc-200">
                Canvas is empty
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Drag components from the left palette or click{' '}
                <span className="text-indigo-400">Load Starter Template</span> above.
              </p>
            </div>
          </div>
        )}

        {/* Floating Edge Editor Bar */}
        {selectedEdge && (
          <div className="absolute right-3 top-3 z-30 flex flex-col gap-2 rounded-xl border border-zinc-700 bg-[#121217]/95 p-3 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Edit Connection Label
              </span>
              <button
                onClick={() => setSelectedEdgeId(null)}
                className="text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <input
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
                className="w-36 rounded-md border border-zinc-800 bg-[#0A0A0E] px-2 py-1 font-mono text-[11px] text-zinc-100 focus:border-indigo-500/60 focus:outline-none"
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
                  className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-400 hover:border-indigo-500/40 hover:text-zinc-200"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        <ReactFlow
          nodes={nodes}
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
          fitViewOptions={{ padding: 0.28 }}
          deleteKeyCode={['Backspace', 'Delete']}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.1} color="#27272a" />
          <Controls position="bottom-right" className="!mb-2 !mr-2" />
          <MiniMap
            position="bottom-right"
            className="!mb-14 !mr-2 hidden sm:block"
            nodeColor={(n) => {
              const t = (n.data as SystemNodeData)?.componentType;
              return COMPONENT_CATALOG_MAP[t]?.accentHex ?? '#6366F1';
            }}
            maskColor="rgba(9, 9, 11, 0.72)"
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
  );
}

export function SystemCanvas(props: SystemCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <SystemCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

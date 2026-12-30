'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  History,
  PlayCircle,
  CheckCircle2,
  ClipboardCheck,
  AlertCircle,
} from 'lucide-react';
import type {
  GradingResult,
  SubmissionRecord,
  SystemDesignProblem,
} from '@/lib/grading/types';
import { PROBLEMS } from '@/data/problems';
import {
  buildNodesFromTemplate,
  useWorkspaceStore,
} from '@/lib/store/useWorkspaceStore';
import { cn, getScoreColorClass } from '@/lib/utils';
import { ProblemDescription } from '@/components/problem/ProblemDescription';
import { VisualExplainer } from '@/components/problem/VisualExplainer';
import { EditorialTab } from '@/components/problem/EditorialTab';
import { SubmissionsTab } from '@/components/problem/SubmissionsTab';
import { SystemCanvas } from '@/components/canvas/SystemCanvas';
import { DesignScratchpad } from '@/components/canvas/DesignScratchpad';
import { EvaluationDrawer } from '@/components/grading/EvaluationDrawer';
import { BeginnerProblemFlow } from '@/components/problem/BeginnerProblemFlow';

const EMPTY_SUBMISSIONS: SubmissionRecord[] = [];
const EMPTY_SCRATCHPAD = {
  capacityMath: '',
  apiContracts: '',
  dataModel: '',
};

type LeftTab = 'description' | 'visual' | 'editorial' | 'submissions';

interface ResizableWorkspaceProps {
  problem: SystemDesignProblem;
}

export function ResizableWorkspace({ problem }: ResizableWorkspaceProps) {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<LeftTab>(
    initialTabParam === 'visual'
      ? 'visual'
      : initialTabParam === 'editorial'
      ? 'editorial'
      : initialTabParam === 'submissions'
      ? 'submissions'
      : 'description'
  );

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeResult, setActiveResult] = useState<GradingResult | null>(null);
  const [scratchpadCollapsed, setScratchpadCollapsed] = useState(false);

  const hasHydrated = useWorkspaceStore((s) => s.hasHydrated);
  const experienceMode = useWorkspaceStore((s) => s.experienceMode);
  const workspace = useWorkspaceStore((s) => s.workspaces[problem.slug]);
  const problemSubmissions =
    useWorkspaceStore((s) => s.submissions[problem.slug]) ?? EMPTY_SUBMISSIONS;
  const latestResult = useWorkspaceStore((s) => s.latestResultBySlug[problem.slug] ?? null);

  const ensureWorkspace = useWorkspaceStore((s) => s.ensureWorkspace);
  const setNodes = useWorkspaceStore((s) => s.setNodes);
  const setEdges = useWorkspaceStore((s) => s.setEdges);
  const addNode = useWorkspaceStore((s) => s.addNode);
  const updateNodeData = useWorkspaceStore((s) => s.updateNodeData);
  const removeNode = useWorkspaceStore((s) => s.removeNode);
  const updateEdgeLabel = useWorkspaceStore((s) => s.updateEdgeLabel);
  const removeEdge = useWorkspaceStore((s) => s.removeEdge);
  const setScratchpadField = useWorkspaceStore((s) => s.setScratchpadField);
  const resetCanvas = useWorkspaceStore((s) => s.resetCanvas);
  const loadStarterTemplate = useWorkspaceStore((s) => s.loadStarterTemplate);
  const autoLayout = useWorkspaceStore((s) => s.autoLayout);
  const recordSubmission = useWorkspaceStore((s) => s.recordSubmission);
  const restoreSubmission = useWorkspaceStore((s) => s.restoreSubmission);

  useEffect(() => {
    if (hasHydrated) {
      ensureWorkspace(problem.slug, problem.starterTemplate);
    }
  }, [hasHydrated, problem.slug, problem.starterTemplate, ensureWorkspace]);

  // Fallback initial view before hydration completes
  const fallbackTemplate = React.useMemo(
    () => buildNodesFromTemplate(problem.starterTemplate),
    [problem.starterTemplate]
  );

  const nodes = workspace?.nodes ?? fallbackTemplate.nodes;
  const edges = workspace?.edges ?? fallbackTemplate.edges;
  const scratchpad = workspace?.scratchpad ?? EMPTY_SCRATCHPAD;

  // Sibling problem navigation
  const currentIdx = PROBLEMS.findIndex((p) => p.slug === problem.slug);
  const prevProblem = currentIdx > 0 ? PROBLEMS[currentIdx - 1] : null;
  const nextProblem =
    currentIdx >= 0 && currentIdx < PROBLEMS.length - 1 ? PROBLEMS[currentIdx + 1] : null;

  const handleEvaluate = async () => {
    setIsEvaluating(true);
    setEvalError(null);
    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: problem.slug,
          nodes,
          edges,
          scratchpad,
        }),
      });
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Evaluation failed (HTTP ${response.status})`);
      }
      const result = (await response.json()) as GradingResult;
      recordSubmission(problem.slug, result);
      setActiveResult(result);
      setDrawerOpen(true);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate diagram.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleInspectSubmission = (sub: SubmissionRecord) => {
    setActiveResult(sub.result);
    setDrawerOpen(true);
  };

  // Compute initial display tabs cleanly (friendly labels in Beginner mode)
  const leftTabs: Array<{
    key: LeftTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { key: 'description', label: 'Brief', icon: FileText },
    { key: 'visual', label: 'Visual Guide', icon: PlayCircle },
    { key: 'editorial', label: 'Solution', icon: BookOpen },
    {
      key: 'submissions',
      label: 'History',
      icon: History,
      badge: hasHydrated ? problemSubmissions.length : 0,
    },
  ];

  const displayResult = activeResult ?? latestResult;
  const isBeginner = (hasHydrated ? experienceMode : 'beginner') === 'beginner';

  if (isBeginner) {
    return (
      <>
        <BeginnerProblemFlow
          problem={problem}
          initialStep={initialTabParam === 'visual' ? 'walkthrough' : 'learn'}
          nodes={nodes}
          edges={edges}
          scratchpad={scratchpad}
          latestResult={displayResult}
          submissions={hasHydrated ? problemSubmissions : EMPTY_SUBMISSIONS}
          isEvaluating={isEvaluating}
          onNodesChangeAll={(next) => setNodes(problem.slug, next)}
          onEdgesChangeAll={(next) => setEdges(problem.slug, next)}
          onAddNode={(node) => addNode(problem.slug, node)}
          onUpdateNodeData={(id, patch) => updateNodeData(problem.slug, id, patch)}
          onRemoveNode={(id) => removeNode(problem.slug, id)}
          onUpdateEdgeLabel={(id, label) => updateEdgeLabel(problem.slug, id, label)}
          onRemoveEdge={(id) => removeEdge(problem.slug, id)}
          onScratchpadField={(field, val) => setScratchpadField(problem.slug, field, val)}
          onResetCanvas={() => resetCanvas(problem.slug)}
          onLoadStarter={() => loadStarterTemplate(problem.slug, problem.starterTemplate)}
          onAutoLayout={() => autoLayout(problem.slug)}
          onSubmit={handleEvaluate}
          onRestoreCanvas={(subId) => restoreSubmission(problem.slug, subId)}
          onInspectSubmission={handleInspectSubmission}
        />
        <EvaluationDrawer
          open={drawerOpen}
          result={activeResult}
          onClose={() => setDrawerOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="flex h-[calc(100vh-56px)] w-full flex-col overflow-hidden bg-[#09090B]">
      {/* Thin Error Banner if Evaluate fails */}
      {evalError && (
        <div className="flex shrink-0 items-center justify-between border-b border-rose-500/35 bg-rose-950/50 px-4 py-1.5 text-xs text-rose-200">
          <span className="flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
            {evalError}
          </span>
          <button
            onClick={() => setEvalError(null)}
            className="text-rose-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Horizontal Split Workspace */}
      <div className="flex-1 min-h-0">
        <PanelGroup direction="horizontal" autoSaveId="sysmis-workspace-split">
          {/* LEFT PANE: Problem Brief, Visual Explanation, Editorial, Submissions */}
          <Panel defaultSize={42} minSize={28} maxSize={64}>
            <div className="flex h-full flex-col border-r border-zinc-800/80 bg-[#101014]">
              {/* Left Pane Navigation Sub-bar */}
              <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-zinc-800/90 bg-[#0C0C10] px-2.5">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  <Link
                    href="/"
                    className="mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
                    title="Back to Problem Explorer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Link>

                  {leftTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                          'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition whitespace-nowrap',
                          active
                            ? 'bg-zinc-800/90 text-white'
                            : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-3.5 w-3.5',
                            active
                              ? tab.key === 'visual'
                                ? 'text-indigo-400'
                                : 'text-zinc-100'
                              : 'text-zinc-500'
                          )}
                        />
                        <span>{tab.label}</span>
                        {tab.badge !== undefined && tab.badge > 0 && (
                          <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-400">
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Prev/Next Problem Arrows */}
                <div className="hidden shrink-0 items-center gap-1 xl:flex">
                  {prevProblem ? (
                    <Link
                      href={`/problems/${prevProblem.slug}`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      title={`Prev: ${prevProblem.title}`}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded border border-zinc-900 text-zinc-700">
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </span>
                  )}
                  {nextProblem ? (
                    <Link
                      href={`/problems/${nextProblem.slug}`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      title={`Next: ${nextProblem.title}`}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded border border-zinc-900 text-zinc-700">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>

              {/* Left Pane Scrollable Tab Body */}
              <div className="flex-1 overflow-y-auto">
                {activeTab === 'description' && (
                  <ProblemDescription
                    problem={problem}
                    onJumpToVisual={() => setActiveTab('visual')}
                  />
                )}
                {activeTab === 'visual' && <VisualExplainer problem={problem} />}
                {activeTab === 'editorial' && <EditorialTab problem={problem} />}
                {activeTab === 'submissions' && (
                  <SubmissionsTab
                    submissions={hasHydrated ? problemSubmissions : []}
                    onRestoreCanvas={(subId) => restoreSubmission(problem.slug, subId)}
                    onInspectSubmission={handleInspectSubmission}
                  />
                )}
              </div>

              {/* Compact Left Footer showing Latest Evaluation Score Pill */}
              {hasHydrated && displayResult && (
                <div className="flex h-9 shrink-0 items-center justify-between border-t border-zinc-800/80 bg-[#0C0C10] px-3.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    {displayResult.score >= 80 ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <ClipboardCheck className="h-3.5 w-3.5 text-indigo-400" />
                    )}
                    <span className="text-zinc-400">Latest score:</span>
                    <span
                      className={cn(
                        'font-mono font-bold',
                        getScoreColorClass(displayResult.score)
                      )}
                    >
                      {displayResult.score}%
                    </span>
                    <span className="hidden text-zinc-600 sm:inline">
                      ({displayResult.mode === 'hybrid' ? 'Hybrid AI' : 'Deterministic'})
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveResult(displayResult);
                      setDrawerOpen(true);
                    }}
                    className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    Open Report →
                  </button>
                </div>
              )}
            </div>
          </Panel>

          <PanelResizeHandle className="resize-handle-horizontal" />

          {/* RIGHT PANE: Interactive Canvas + Collapsible Scratchpad */}
          <Panel defaultSize={58} minSize={36}>
            <div className="flex h-full flex-col">
              {scratchpadCollapsed ? (
                <>
                  <div className="flex-1 min-h-0">
                    <SystemCanvas
                      problem={problem}
                      nodes={nodes}
                      edges={edges}
                      latestResult={displayResult}
                      isEvaluating={isEvaluating}
                      onNodesChangeAll={(next) => setNodes(problem.slug, next)}
                      onEdgesChangeAll={(next) => setEdges(problem.slug, next)}
                      onAddNode={(node) => addNode(problem.slug, node)}
                      onUpdateNodeData={(id, patch) => updateNodeData(problem.slug, id, patch)}
                      onRemoveNode={(id) => removeNode(problem.slug, id)}
                      onUpdateEdgeLabel={(id, label) => updateEdgeLabel(problem.slug, id, label)}
                      onRemoveEdge={(id) => removeEdge(problem.slug, id)}
                      onResetCanvas={() => resetCanvas(problem.slug)}
                      onLoadStarter={() => loadStarterTemplate(problem.slug, problem.starterTemplate)}
                      onAutoLayout={() => autoLayout(problem.slug)}
                      onSubmit={handleEvaluate}
                    />
                  </div>
                  <div className="h-9 shrink-0 border-t border-zinc-800/90">
                    <DesignScratchpad
                      scratchpad={scratchpad}
                      problemTitle={problem.title}
                      collapsed={true}
                      onToggleCollapse={() => setScratchpadCollapsed(false)}
                      onChangeField={(field, val) => setScratchpadField(problem.slug, field, val)}
                    />
                  </div>
                </>
              ) : (
                <PanelGroup direction="vertical" autoSaveId="sysmis-canvas-vertical">
                  <Panel defaultSize={75} minSize={40}>
                    <SystemCanvas
                      problem={problem}
                      nodes={nodes}
                      edges={edges}
                      latestResult={displayResult}
                      isEvaluating={isEvaluating}
                      onNodesChangeAll={(next) => setNodes(problem.slug, next)}
                      onEdgesChangeAll={(next) => setEdges(problem.slug, next)}
                      onAddNode={(node) => addNode(problem.slug, node)}
                      onUpdateNodeData={(id, patch) => updateNodeData(problem.slug, id, patch)}
                      onRemoveNode={(id) => removeNode(problem.slug, id)}
                      onUpdateEdgeLabel={(id, label) => updateEdgeLabel(problem.slug, id, label)}
                      onRemoveEdge={(id) => removeEdge(problem.slug, id)}
                      onResetCanvas={() => resetCanvas(problem.slug)}
                      onLoadStarter={() => loadStarterTemplate(problem.slug, problem.starterTemplate)}
                      onAutoLayout={() => autoLayout(problem.slug)}
                      onSubmit={handleEvaluate}
                    />
                  </Panel>

                  <PanelResizeHandle className="resize-handle-vertical" />

                  <Panel defaultSize={25} minSize={12} maxSize={50}>
                    <DesignScratchpad
                      scratchpad={scratchpad}
                      problemTitle={problem.title}
                      collapsed={false}
                      onToggleCollapse={() => setScratchpadCollapsed(true)}
                      onChangeField={(field, val) => setScratchpadField(problem.slug, field, val)}
                    />
                  </Panel>
                </PanelGroup>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>

      {/* Evaluation Slide-over Drawer */}
      <EvaluationDrawer
        open={drawerOpen}
        result={activeResult}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}

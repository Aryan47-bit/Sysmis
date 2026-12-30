'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  ComponentType,
  EngineStatus,
  GradingResult,
  ScratchpadState,
  StarterTemplate,
  SubmissionRecord,
  SystemEdgeData,
  SystemFlowEdge,
  SystemFlowNode,
  SystemNodeData,
} from '@/lib/grading/types';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { generateId } from '@/lib/utils';

export interface ProblemWorkspaceState {
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
  scratchpad: ScratchpadState;
  updatedAt: number;
}

const EMPTY_SCRATCHPAD: ScratchpadState = {
  capacityMath: '',
  apiContracts: '',
  dataModel: '',
};

export function buildNodesFromTemplate(template: StarterTemplate): {
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
} {
  const nodes: SystemFlowNode[] = template.nodes.map((n) => {
    const meta = COMPONENT_CATALOG_MAP[n.type];
    return {
      id: n.id,
      type: 'systemNode',
      position: { ...n.position },
      data: {
        componentType: n.type,
        label: n.label || meta.label,
        sublabel: n.sublabel || meta.defaultSublabel,
        tags: n.tags ? [...n.tags] : [],
        notes: n.notes || '',
      },
    };
  });

  const edges: SystemFlowEdge[] = template.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    type: 'smoothstep',
    animated: true,
    data: {
      trafficStatus: 'normal',
      protocol: e.label,
    } as SystemEdgeData,
    style: { stroke: '#6366F1', strokeWidth: 1.75 },
  }));

  return { nodes, edges };
}

/**
 * Computes a clean left-to-right architectural layer layout using topological BFS.
 */
export function computeAutoLayout(
  nodes: SystemFlowNode[],
  edges: SystemFlowEdge[]
): SystemFlowNode[] {
  if (nodes.length === 0) return nodes;

  const LAYER_PRIORITY: Record<ComponentType, number> = {
    client: 0,
    dns: 1,
    cdn: 1,
    load_balancer: 2,
    api_gateway: 2,
    rate_limiter: 2,
    websocket_server: 3,
    app_server: 3,
    message_queue: 4,
    worker: 5,
    cache: 4,
    search_index: 5,
    sql_db: 5,
    nosql_db: 5,
    object_storage: 5,
  };

  // Build adjacency and incoming count
  const adj = new Map<string, string[]>();
  const inDegree = new Map<string, number>();
  for (const node of nodes) {
    adj.set(node.id, []);
    inDegree.set(node.id, 0);
  }
  for (const edge of edges) {
    if (adj.has(edge.source) && inDegree.has(edge.target)) {
      adj.get(edge.source)!.push(edge.target);
      inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
    }
  }

  // BFS depth from clients or zero-indegree nodes
  const depth = new Map<string, number>();
  const queue: string[] = [];
  for (const node of nodes) {
    if (node.data.componentType === 'client' || (inDegree.get(node.id) ?? 0) === 0) {
      depth.set(node.id, node.data.componentType === 'client' ? 0 : LAYER_PRIORITY[node.data.componentType] ?? 0);
      queue.push(node.id);
    }
  }

  const visited = new Set<string>(queue);
  let guard = 0;
  while (queue.length > 0 && guard < 1000) {
    guard++;
    const curr = queue.shift()!;
    const currDepth = depth.get(curr) ?? 0;
    for (const next of adj.get(curr) ?? []) {
      const nextDepth = Math.min(6, currDepth + 1);
      if ((depth.get(next) ?? -1) < nextDepth && !visited.has(next)) {
        depth.set(next, nextDepth);
        visited.add(next);
        queue.push(next);
      }
    }
  }

  // Group into columns
  const columns = new Map<number, SystemFlowNode[]>();
  for (const node of nodes) {
    const col = depth.has(node.id) ? depth.get(node.id)! : LAYER_PRIORITY[node.data.componentType] ?? 2;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col)!.push(node);
  }

  const sortedCols = Array.from(columns.keys()).sort((a, b) => a - b);
  const posMap = new Map<string, { x: number; y: number }>();

  const X_GAP = 250;
  const Y_GAP = 135;
  const START_X = 60;
  const CENTER_Y = 260;

  sortedCols.forEach((colKey, colIdx) => {
    const colNodes = columns.get(colKey)!;
    const totalHeight = (colNodes.length - 1) * Y_GAP;
    const startY = Math.max(40, CENTER_Y - totalHeight / 2);
    colNodes.forEach((node, rowIdx) => {
      posMap.set(node.id, {
        x: START_X + colIdx * X_GAP,
        y: startY + rowIdx * Y_GAP,
      });
    });
  });

  return nodes.map((node) => ({
    ...node,
    position: posMap.get(node.id) ?? node.position,
  }));
}

export type ExperienceMode = 'beginner' | 'interview';

export interface UserProfile {
  displayName: string;
  headline: string;
  bio: string;
  targetRole: string;
  socials?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
}

export interface PersonalNote {
  id: string;
  question: string;
  answer: string;
  problemSlug?: string;
  createdAt: number;
}

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'System Learner',
  headline: 'Building distributed systems intuition, one diagram at a time',
  bio: 'Practicing visual architecture trade-offs on Sysmis.',
  targetRole: 'Full-Stack / Backend Engineer',
};

interface WorkspaceStoreState {
  workspaces: Record<string, ProblemWorkspaceState>;
  submissions: Record<string, SubmissionRecord[]>;
  latestResultBySlug: Record<string, GradingResult | null>;
  dailyGoal: number;
  experienceMode: ExperienceMode;
  completedLessons: string[];
  completedStarterLevels: string[];
  skipStarterOnStartup: boolean;
  profile: UserProfile;
  personalNotes: PersonalNote[];
  engineStatus: EngineStatus;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setEngineStatus: (status: EngineStatus) => void;
  setDailyGoal: (goal: number) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  setSkipStarterOnStartup: (skip: boolean) => void;
  markLessonComplete: (lessonId: string) => void;
  markStarterLevelComplete: (levelId: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addPersonalNote: (input: { question: string; answer: string; problemSlug?: string }) => void;
  deletePersonalNote: (noteId: string) => void;

  ensureWorkspace: (slug: string, starterTemplate: StarterTemplate) => void;
  setNodes: (slug: string, nodes: SystemFlowNode[]) => void;
  setEdges: (slug: string, edges: SystemFlowEdge[]) => void;
  addNode: (slug: string, node: SystemFlowNode) => void;
  updateNodeData: (slug: string, nodeId: string, patch: Partial<SystemNodeData>) => void;
  removeNode: (slug: string, nodeId: string) => void;
  updateEdgeLabel: (slug: string, edgeId: string, label: string) => void;
  removeEdge: (slug: string, edgeId: string) => void;
  setScratchpadField: (slug: string, field: keyof ScratchpadState, value: string) => void;
  resetCanvas: (slug: string) => void;
  loadStarterTemplate: (slug: string, template: StarterTemplate) => void;
  autoLayout: (slug: string) => void;

  recordSubmission: (slug: string, result: GradingResult) => SubmissionRecord;
  restoreSubmission: (slug: string, submissionId: string) => boolean;
  setLatestResult: (slug: string, result: GradingResult | null) => void;
}

const DEFAULT_ENGINE_STATUS: EngineStatus = {
  mode: 'deterministic',
  provider: null,
  label: 'Deterministic Engine Active',
};

export const useWorkspaceStore = create<WorkspaceStoreState>()(
  persist(
    (set, get) => ({
      workspaces: {},
      submissions: {},
      latestResultBySlug: {},
      dailyGoal: 1,
      experienceMode: 'beginner',
      completedLessons: [],
      completedStarterLevels: [],
      skipStarterOnStartup: false,
      profile: DEFAULT_PROFILE,
      personalNotes: [],
      engineStatus: DEFAULT_ENGINE_STATUS,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setEngineStatus: (status) => set({ engineStatus: status }),
      setDailyGoal: (goal) =>
        set({ dailyGoal: Math.max(1, Math.min(10, Math.round(goal))) }),
      setExperienceMode: (mode) => set({ experienceMode: mode }),
      setSkipStarterOnStartup: (skip) => set({ skipStarterOnStartup: skip }),
      markLessonComplete: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      markStarterLevelComplete: (levelId) =>
        set((state) => ({
          completedStarterLevels: state.completedStarterLevels.includes(levelId)
            ? state.completedStarterLevels
            : [...state.completedStarterLevels, levelId],
        })),
      updateProfile: (patch) =>
        set((state) => ({
          profile: { ...state.profile, ...patch },
        })),
      addPersonalNote: (input) =>
        set((state) => ({
          personalNotes: [
            {
              id: generateId('note'),
              question: input.question.trim(),
              answer: input.answer.trim(),
              problemSlug: input.problemSlug || undefined,
              createdAt: Date.now(),
            },
            ...state.personalNotes,
          ],
        })),
      deletePersonalNote: (noteId) =>
        set((state) => ({
          personalNotes: state.personalNotes.filter((n) => n.id !== noteId),
        })),

      ensureWorkspace: (slug, starterTemplate) => {
        const existing = get().workspaces[slug];
        if (existing) return;
        const { nodes, edges } = buildNodesFromTemplate(starterTemplate);
        set((state) => ({
          workspaces: {
            ...state.workspaces,
            [slug]: {
              nodes,
              edges,
              scratchpad: { ...EMPTY_SCRATCHPAD },
              updatedAt: Date.now(),
            },
          },
        }));
      },

      setNodes: (slug, nodes) =>
        set((state) => {
          const prev = state.workspaces[slug] ?? {
            nodes: [],
            edges: [],
            scratchpad: { ...EMPTY_SCRATCHPAD },
            updatedAt: Date.now(),
          };
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: { ...prev, nodes, updatedAt: Date.now() },
            },
          };
        }),

      setEdges: (slug, edges) =>
        set((state) => {
          const prev = state.workspaces[slug] ?? {
            nodes: [],
            edges: [],
            scratchpad: { ...EMPTY_SCRATCHPAD },
            updatedAt: Date.now(),
          };
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: { ...prev, edges, updatedAt: Date.now() },
            },
          };
        }),

      addNode: (slug, node) =>
        set((state) => {
          const prev = state.workspaces[slug] ?? {
            nodes: [],
            edges: [],
            scratchpad: { ...EMPTY_SCRATCHPAD },
            updatedAt: Date.now(),
          };
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: { ...prev, nodes: [...prev.nodes, node], updatedAt: Date.now() },
            },
          };
        }),

      updateNodeData: (slug, nodeId, patch) =>
        set((state) => {
          const prev = state.workspaces[slug];
          if (!prev) return state;
          const nodes = prev.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, ...patch } }
              : node
          );
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: { ...prev, nodes, updatedAt: Date.now() },
            },
          };
        }),

      removeNode: (slug, nodeId) =>
        set((state) => {
          const prev = state.workspaces[slug];
          if (!prev) return state;
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                ...prev,
                nodes: prev.nodes.filter((n) => n.id !== nodeId),
                edges: prev.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
                updatedAt: Date.now(),
              },
            },
          };
        }),

      updateEdgeLabel: (slug, edgeId, label) =>
        set((state) => {
          const prev = state.workspaces[slug];
          if (!prev) return state;
          const edges = prev.edges.map((e) =>
            e.id === edgeId
              ? { ...e, label, data: { ...(e.data ?? {}), protocol: label } }
              : e
          );
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: { ...prev, edges, updatedAt: Date.now() },
            },
          };
        }),

      removeEdge: (slug, edgeId) =>
        set((state) => {
          const prev = state.workspaces[slug];
          if (!prev) return state;
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                ...prev,
                edges: prev.edges.filter((e) => e.id !== edgeId),
                updatedAt: Date.now(),
              },
            },
          };
        }),

      setScratchpadField: (slug, field, value) =>
        set((state) => {
          const prev = state.workspaces[slug] ?? {
            nodes: [],
            edges: [],
            scratchpad: { ...EMPTY_SCRATCHPAD },
            updatedAt: Date.now(),
          };
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                ...prev,
                scratchpad: { ...prev.scratchpad, [field]: value },
                updatedAt: Date.now(),
              },
            },
          };
        }),

      resetCanvas: (slug) =>
        set((state) => {
          const prev = state.workspaces[slug];
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                nodes: [],
                edges: [],
                scratchpad: prev?.scratchpad ?? { ...EMPTY_SCRATCHPAD },
                updatedAt: Date.now(),
              },
            },
          };
        }),

      loadStarterTemplate: (slug, template) =>
        set((state) => {
          const prev = state.workspaces[slug];
          const { nodes, edges } = buildNodesFromTemplate(template);
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                nodes,
                edges,
                scratchpad: prev?.scratchpad ?? { ...EMPTY_SCRATCHPAD },
                updatedAt: Date.now(),
              },
            },
          };
        }),

      autoLayout: (slug) =>
        set((state) => {
          const prev = state.workspaces[slug];
          if (!prev) return state;
          return {
            workspaces: {
              ...state.workspaces,
              [slug]: {
                ...prev,
                nodes: computeAutoLayout(prev.nodes, prev.edges),
                updatedAt: Date.now(),
              },
            },
          };
        }),

      recordSubmission: (slug, result) => {
        const current = get().workspaces[slug] ?? {
          nodes: [],
          edges: [],
          scratchpad: { ...EMPTY_SCRATCHPAD },
          updatedAt: Date.now(),
        };
        const record: SubmissionRecord = {
          id: generateId('sub'),
          problemSlug: slug,
          timestamp: result.evaluatedAt || Date.now(),
          result,
          snapshot: {
            nodes: JSON.parse(JSON.stringify(current.nodes)),
            edges: JSON.parse(JSON.stringify(current.edges)),
            scratchpad: { ...current.scratchpad },
          },
        };

        set((state) => {
          const existing = state.submissions[slug] ?? [];
          return {
            submissions: {
              ...state.submissions,
              [slug]: [record, ...existing].slice(0, 30),
            },
            latestResultBySlug: {
              ...state.latestResultBySlug,
              [slug]: result,
            },
            engineStatus: {
              mode: result.mode,
              provider: result.provider,
              label:
                result.mode === 'hybrid'
                  ? 'Hybrid AI + Rules Active'
                  : 'Deterministic Engine Active',
            },
          };
        });

        return record;
      },

      restoreSubmission: (slug, submissionId) => {
        const list = get().submissions[slug] ?? [];
        const match = list.find((s) => s.id === submissionId);
        if (!match) return false;
        set((state) => ({
          workspaces: {
            ...state.workspaces,
            [slug]: {
              nodes: JSON.parse(JSON.stringify(match.snapshot.nodes)),
              edges: JSON.parse(JSON.stringify(match.snapshot.edges)),
              scratchpad: { ...match.snapshot.scratchpad },
              updatedAt: Date.now(),
            },
          },
          latestResultBySlug: {
            ...state.latestResultBySlug,
            [slug]: match.result,
          },
        }));
        return true;
      },

      setLatestResult: (slug, result) =>
        set((state) => ({
          latestResultBySlug: {
            ...state.latestResultBySlug,
            [slug]: result,
          },
        })),
    }),
    {
      name: 'sysmis-workspace-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        workspaces: state.workspaces,
        submissions: state.submissions,
        latestResultBySlug: state.latestResultBySlug,
        dailyGoal: state.dailyGoal,
        experienceMode: state.experienceMode,
        completedLessons: state.completedLessons,
        completedStarterLevels: state.completedStarterLevels,
        profile: state.profile,
        personalNotes: state.personalNotes,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function computeProgressSummary(submissions: Record<string, SubmissionRecord[]>, totalProblems: number) {
  let solvedCount = 0;
  let attemptedCount = 0;
  const bestScores: number[] = [];
  const activeDates = new Set<string>();

  for (const list of Object.values(submissions)) {
    if (!list || list.length === 0) continue;
    attemptedCount++;
    const best = Math.max(...list.map((s) => s.result.score));
    bestScores.push(best);
    if (best >= 80) solvedCount++;
    for (const sub of list) {
      const d = new Date(sub.timestamp);
      activeDates.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
  }

  const averageScore =
    bestScores.length > 0
      ? Math.round(bestScores.reduce((a, b) => a + b, 0) / bestScores.length)
      : 0;

  // Calculate consecutive day streak ending today (or yesterday if not submitted today)
  let streak = 0;
  const now = new Date();
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const cursor = new Date(now);
  if (!activeDates.has(key(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDates.has(key(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    solvedCount,
    attemptedCount,
    totalProblems,
    averageScore,
    streak,
  };
}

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
}

export interface ForumReply {
  id: string;
  authorName: string;
  authorBadge?: string;
  body: string;
  createdAt: number;
  likes: number;
  likedByMe?: boolean;
}

export type ForumCategory =
  | 'Beginner Questions'
  | 'Architecture Critique'
  | 'Show & Tell'
  | 'Interview Tips';

export interface ForumPost {
  id: string;
  title: string;
  body: string;
  category: ForumCategory;
  problemSlug?: string;
  authorName: string;
  authorBadge?: string;
  createdAt: number;
  likes: number;
  likedByMe?: boolean;
  views: number;
  replies: ForumReply[];
}

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'System Learner',
  headline: 'Building distributed systems intuition, one diagram at a time',
  bio: 'Practicing visual architecture trade-offs on Sysmis.',
  targetRole: 'Full-Stack / Backend Engineer',
};

const SEED_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post-seed-1',
    title: 'When do I actually need a Message Queue instead of just calling the server?',
    body: 'I keep seeing Kafka / Message Queue in almost every medium problem. As a beginner, I do not really get why Server A cannot just send an HTTP request straight to Server B. Can someone explain it with a simple analogy?',
    category: 'Beginner Questions',
    authorName: 'Maya Chen',
    authorBadge: 'Learner',
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
    likes: 42,
    views: 318,
    replies: [
      {
        id: 'rep-1a',
        authorName: 'Arjun Mehta',
        authorBadge: 'Mentor',
        body: 'Think of a restaurant! Calling Server B directly is like the waiter standing next to the stove staring at the chef until the pasta finishes — nobody else gets seated. A Message Queue is the ticket rail: the waiter clips the order ticket, goes right back to greeting guests, and the chef (Worker) cooks tickets at a safe pace.',
        createdAt: Date.now() - 1000 * 60 * 60 * 5,
        likes: 29,
      },
      {
        id: 'rep-1b',
        authorName: 'Sofia Rossi',
        authorBadge: 'Builder',
        body: 'Also huge bonus: if the chef steps out for 2 minutes (a server restarts), the ticket is still safely pinned on the rail instead of vanishing!',
        createdAt: Date.now() - 1000 * 60 * 60 * 4,
        likes: 15,
      },
    ],
  },
  {
    id: 'post-seed-2',
    title: 'How I finally understood URL Shortener (coat-check analogy + Redis tip)',
    body: 'If you are stuck on Problem #1, stop worrying about Base62 math for a minute. Just picture a busy coat check: 100 people ask for their coat back for every 1 person dropping a coat off. Put the 20% most popular coats right behind the front desk (Redis Cache) so you do not walk to the basement warehouse (SQL DB) every single time!',
    category: 'Beginner Questions',
    problemSlug: 'url-shortener',
    authorName: 'Daniel Park',
    authorBadge: 'Streak 14d',
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    likes: 61,
    views: 504,
    replies: [
      {
        id: 'rep-2a',
        authorName: 'Nisha Patel',
        authorBadge: 'Learner',
        body: 'This clicked way faster than any textbook chapter. Adding a Redis Cache between URL API and SQL bumped my score from 40% to 85% immediately!',
        createdAt: Date.now() - 1000 * 60 * 60 * 20,
        likes: 18,
      },
    ],
  },
  {
    id: 'post-seed-3',
    title: 'Critique my Ticket Booking setup: Redis Lock vs SQL FOR UPDATE?',
    body: 'In #51 Ticket Booking, if PostgreSQL already prevents double-bookings using SELECT ... FOR UPDATE inside a transaction, why do we also need a Redis lock in front? Feels redundant!',
    category: 'Architecture Critique',
    problemSlug: 'ticket-booking',
    authorName: 'Leo Morales',
    authorBadge: 'Builder',
    createdAt: Date.now() - 1000 * 60 * 60 * 38,
    likes: 34,
    views: 276,
    replies: [
      {
        id: 'rep-3a',
        authorName: 'Hannah Kim',
        authorBadge: 'Staff Eng',
        body: 'Great instinct! SQL alone IS correct for 100 users. It falls over for 100,000 fans clicking Seat A1 in the same second: 99,999 requests sit waiting on a DB connection socket holding row locks, starving the entire site. Redis SET NX EX 600 acts like a velvet-rope bouncer rejecting 99,999 losing clicks in <1ms so SQL only processes the 1 winner!',
        createdAt: Date.now() - 1000 * 60 * 60 * 34,
        likes: 41,
      },
    ],
  },
  {
    id: 'post-seed-4',
    title: 'SQL vs NoSQL cheat sheet for anyone totally new',
    body: 'I always freeze choosing between SQL DB and NoSQL DB on the palette. Here is my dead-simple rule of thumb: pick SQL when correctness cannot mess up (bank transfers, ticket seats, user accounts). Pick NoSQL when data is huge, simple key-value or timeline appends, and does not need complex joins (chat history, logs, shopping carts).',
    category: 'Interview Tips',
    authorName: 'Priya Nair',
    authorBadge: 'Mentor',
    createdAt: Date.now() - 1000 * 60 * 60 * 52,
    likes: 88,
    views: 812,
    replies: [
      {
        id: 'rep-4a',
        authorName: 'Tom Becker',
        authorBadge: 'Learner',
        body: 'Bookmarked this! Explaining *why* I picked one over the other in Node Inspector also boosted my grading scores.',
        createdAt: Date.now() - 1000 * 60 * 60 * 48,
        likes: 12,
      },
    ],
  },
  {
    id: 'post-seed-5',
    title: 'Hit my first 100/100 on Design a Distributed Rate Limiter!',
    body: 'Sharing what worked after 3 tries: (1) put API Gateway / Rate Limiter between Client and App Server, (2) wire Redis Cache to the gateway, (3) annotate Token Bucket + Lua Atomic Script + HTTP 429 in Node Inspector, and (4) jot Retry-After headers in the bottom Scratchpad.',
    category: 'Show & Tell',
    problemSlug: 'rate-limiter',
    authorName: 'Kevin Wu',
    authorBadge: 'Streak 7d',
    createdAt: Date.now() - 1000 * 60 * 60 * 72,
    likes: 27,
    views: 205,
    replies: [],
  },
];

interface WorkspaceStoreState {
  workspaces: Record<string, ProblemWorkspaceState>;
  submissions: Record<string, SubmissionRecord[]>;
  latestResultBySlug: Record<string, GradingResult | null>;
  dailyGoal: number;
  experienceMode: ExperienceMode;
  completedLessons: string[];
  profile: UserProfile;
  forumPosts: ForumPost[];
  engineStatus: EngineStatus;
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  setEngineStatus: (status: EngineStatus) => void;
  setDailyGoal: (goal: number) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  markLessonComplete: (lessonId: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addForumPost: (input: {
    title: string;
    body: string;
    category: ForumCategory;
    problemSlug?: string;
  }) => ForumPost;
  toggleLikePost: (postId: string) => void;
  addForumReply: (postId: string, body: string) => void;
  toggleLikeReply: (postId: string, replyId: string) => void;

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
      profile: DEFAULT_PROFILE,
      forumPosts: SEED_FORUM_POSTS,
      engineStatus: DEFAULT_ENGINE_STATUS,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setEngineStatus: (status) => set({ engineStatus: status }),
      setDailyGoal: (goal) =>
        set({ dailyGoal: Math.max(1, Math.min(10, Math.round(goal))) }),
      setExperienceMode: (mode) => set({ experienceMode: mode }),
      markLessonComplete: (lessonId) =>
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        })),
      updateProfile: (patch) =>
        set((state) => ({
          profile: { ...state.profile, ...patch },
        })),
      addForumPost: (input) => {
        const post: ForumPost = {
          id: generateId('post'),
          title: input.title.trim(),
          body: input.body.trim(),
          category: input.category,
          problemSlug: input.problemSlug || undefined,
          authorName: get().profile.displayName || 'System Learner',
          authorBadge: get().experienceMode === 'beginner' ? 'Learner' : 'Builder',
          createdAt: Date.now(),
          likes: 1,
          likedByMe: true,
          views: 1,
          replies: [],
        };
        set((state) => ({
          forumPosts: [post, ...state.forumPosts],
        }));
        return post;
      },
      toggleLikePost: (postId) =>
        set((state) => ({
          forumPosts: state.forumPosts.map((p) => {
            if (p.id !== postId) return p;
            const nextLiked = !p.likedByMe;
            return {
              ...p,
              likedByMe: nextLiked,
              likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
            };
          }),
        })),
      addForumReply: (postId, body) =>
        set((state) => ({
          forumPosts: state.forumPosts.map((p) => {
            if (p.id !== postId) return p;
            const reply: ForumReply = {
              id: generateId('rep'),
              authorName: state.profile.displayName || 'System Learner',
              authorBadge: state.experienceMode === 'beginner' ? 'Learner' : 'Builder',
              body: body.trim(),
              createdAt: Date.now(),
              likes: 1,
              likedByMe: true,
            };
            return {
              ...p,
              replies: [...p.replies, reply],
            };
          }),
        })),
      toggleLikeReply: (postId, replyId) =>
        set((state) => ({
          forumPosts: state.forumPosts.map((p) => {
            if (p.id !== postId) return p;
            return {
              ...p,
              replies: p.replies.map((r) => {
                if (r.id !== replyId) return r;
                const nextLiked = !r.likedByMe;
                return {
                  ...r,
                  likedByMe: nextLiked,
                  likes: Math.max(0, r.likes + (nextLiked ? 1 : -1)),
                };
              }),
            };
          }),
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
        profile: state.profile,
        forumPosts: state.forumPosts,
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

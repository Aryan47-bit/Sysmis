import type { Node, Edge } from '@xyflow/react';

export type ComponentType =
  | 'client'
  | 'dns'
  | 'cdn'
  | 'load_balancer'
  | 'api_gateway'
  | 'rate_limiter'
  | 'app_server'
  | 'worker'
  | 'sql_db'
  | 'nosql_db'
  | 'cache'
  | 'object_storage'
  | 'message_queue'
  | 'websocket_server'
  | 'search_index';

export type ComponentCategory = 'edge' | 'compute' | 'storage' | 'messaging';

export type TrackId =
  | 'foundations'
  | 'caching-storage'
  | 'realtime-scale'
  | 'distributed-data'
  | 'media-infra'
  | 'analytics-ml';

export type GradingMode = 'deterministic' | 'hybrid';

export interface EngineStatus {
  mode: GradingMode;
  provider: 'openai' | 'anthropic' | null;
  label: string;
}

export interface SystemNodeData extends Record<string, unknown> {
  componentType: ComponentType;
  label: string;
  sublabel?: string;
  tags: string[];
  notes: string;
  status?: 'normal' | 'bottleneck' | 'healthy';
  latencyBadge?: string;
  isNew?: boolean;
  issueHint?: string; // Shown directly on canvas for orphans/anti-patterns
}

export type SystemFlowNode = Node<SystemNodeData, 'systemNode'>;

export interface SystemEdgeData extends Record<string, unknown> {
  trafficStatus?: 'normal' | 'congested' | 'optimized';
  protocol?: string;
}

export type SystemFlowEdge = Edge<SystemEdgeData>;

export interface ScratchpadState {
  capacityMath: string;
  apiContracts: string;
  dataModel: string;
}

export interface VisualStepNode {
  id: string;
  type: ComponentType;
  label: string;
  sublabel?: string;
  status?: 'normal' | 'bottleneck' | 'healthy';
  latencyBadge?: string;
  position: { x: number; y: number };
}

export interface VisualStepEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
  trafficStatus?: 'normal' | 'congested' | 'optimized';
}

export interface VisualStep {
  stepNumber: number;
  title: string;
  description: string;
  metricsBadge: string;
  nodes: VisualStepNode[];
  edges: VisualStepEdge[];
}

export type RuleCategory =
  | 'topology'
  | 'component'
  | 'scaling'
  | 'data_consistency'
  | 'scratchpad';

export type RuleCheckType =
  | 'has_component'
  | 'edge_exists'
  | 'no_direct_edge'
  | 'node_metadata_keyword'
  | 'scratchpad_keyword'
  | 'min_node_count';

export interface DeterministicRule {
  id: string;
  category: RuleCategory;
  title: string;
  description: string;
  weight: number; // Points contributing to total rubric score
  isAntiPattern?: boolean; // If true, violation triggers red warning and deducts/penalizes score
  check: {
    type: RuleCheckType;
    targetComponent?: ComponentType;
    targetComponents?: ComponentType[]; // Match any of these component types
    sourceComponent?: ComponentType;
    sourceComponents?: ComponentType[]; // Match any of these source types
    minCount?: number;
    keywords?: string[];
  };
  passFeedback: string;
  failFeedback: string;
}

export interface StarterTemplate {
  nodes: Array<{
    id: string;
    type: ComponentType;
    label: string;
    sublabel?: string;
    tags?: string[];
    notes?: string;
    position: { x: number; y: number };
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    label?: string;
  }>;
}

export interface EnvelopeHint {
  title: string;
  detail: string;
}

export interface SystemDesignProblem {
  id: string;
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  track: TrackId;
  category: string[];
  acceptanceRate: string;
  scaleMetrics: {
    dau: string;
    readQps: string;
    writeQps: string;
    latencySla: string;
    targetScale: string;
  };
  summary: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  envelopeHints: EnvelopeHint[];
  starterTemplate: StarterTemplate;
  visualExplanation: {
    problemOverviewSteps: VisualStep[];
    solutionWalkthroughSteps: VisualStep[];
  };
  editorialMarkdown: string;
  deterministicRules: DeterministicRule[];
  llmRubricPrompt: string;
}

export interface LearningTrack {
  id: TrackId;
  title: string;
  subtitle: string;
  description: string;
  level: string;
  estimatedTime: string;
  accentGradient: string;
  accentHex: string;
  problemSlugs: string[];
  keyConcepts: string[];
}

export interface CriterionResult {
  ruleId: string;
  category: RuleCategory;
  title: string;
  status: 'pass' | 'partial' | 'fail';
  pointsEarned: number;
  pointsPossible: number;
  feedback: string;
}

export interface AntiPatternAlert {
  id: string;
  severity: 'critical' | 'warning';
  title: string;
  description: string;
  affectedNodes?: string[];
  penaltyPoints: number;
}

export interface GraphSummary {
  nodeCount: number;
  edgeCount: number;
  reachableFromClient: number;
  orphanedNodes: Array<{ id: string; label: string; type: ComponentType }>;
  componentsPresent: Record<string, number>;
  scratchpadWordCount: number;
}

export interface GradingResult {
  mode: GradingMode;
  provider: 'openai' | 'anthropic' | null;
  fallbackReason?: string;
  evaluatedAt: number;
  evaluationMs: number;
  problemSlug: string;
  score: number;
  rawEarnedPoints: number;
  totalPossiblePoints: number;
  penaltyPoints: number;
  tier: string;
  tierDescription: string;
  passedCriteria: CriterionResult[];
  missedCriteria: CriterionResult[];
  antiPatterns: AntiPatternAlert[];
  nextStepSuggestion: string;
  summaryFeedback: string;
  llmNotes?: string[];
  graphSummary: GraphSummary;
}

export interface EvaluationRequestPayload {
  problemSlug: string;
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
  scratchpad: ScratchpadState;
}

export interface SubmissionRecord {
  id: string;
  problemSlug: string;
  timestamp: number;
  result: GradingResult;
  snapshot: {
    nodes: SystemFlowNode[];
    edges: SystemFlowEdge[];
    scratchpad: ScratchpadState;
  };
}

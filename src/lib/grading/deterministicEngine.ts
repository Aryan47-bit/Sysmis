import type {
  AntiPatternAlert,
  ComponentType,
  CriterionResult,
  DeterministicRule,
  GradingResult,
  GraphSummary,
  ScratchpadState,
  SystemDesignProblem,
  SystemFlowEdge,
  SystemFlowNode,
} from './types';
import { clamp } from '@/lib/utils';

function getTier(score: number): { tier: string; tierDescription: string } {
  if (score >= 85) {
    return {
      tier: 'Strong Hire / Production Ready',
      tierDescription:
        'Your architecture satisfies core throughput, resilience, and data-modeling requirements with clear bottleneck mitigation.',
    };
  }
  if (score >= 65) {
    return {
      tier: 'Hire / Solid Architecture',
      tierDescription:
        'Core topology and storage choices are strong. Addressing the remaining edge cases or documentation gaps will make this production-ready.',
    };
  }
  if (score >= 40) {
    return {
      tier: 'Developing',
      tierDescription:
        'Good foundation, but key scaling components, async decoupling, or consistency safeguards are still missing under peak load.',
    };
  }
  return {
    tier: 'Needs Foundation',
    tierDescription:
      'Significant structural gaps remain. Focus on wiring the primary request flow, separating storage behind app servers, and eliminating anti-patterns.',
  };
}

function normalizeTypes(single?: ComponentType, multiple?: ComponentType[]): ComponentType[] {
  const set = new Set<ComponentType>();
  if (single) set.add(single);
  if (multiple) multiple.forEach((t) => set.add(t));
  return Array.from(set);
}

function nodeTypeOf(node: SystemFlowNode): ComponentType {
  return node.data?.componentType;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findMatchingKeywords(text: string, keywords: string[]): string[] {
  const haystack = text.toLowerCase();
  const matched: string[] = [];
  for (const kw of keywords) {
    const clean = kw.trim().toLowerCase();
    if (!clean) continue;
    // Use word-boundary friendly regex for short alphanumeric tokens, substring for phrases/symbols
    if (clean.length <= 3 && /^[a-z0-9]+$/.test(clean)) {
      const re = new RegExp(`\\b${escapeRegex(clean)}\\b`, 'i');
      if (re.test(haystack)) matched.push(kw);
    } else if (haystack.includes(clean)) {
      matched.push(kw);
    }
  }
  return matched;
}

interface GraphIndex {
  nodeMap: Map<string, SystemFlowNode>;
  adj: Map<string, string[]>;
  revAdj: Map<string, string[]>;
  undirectedAdj: Map<string, Set<string>>;
  reachableFromClients: Set<string>;
}

function buildGraphIndex(nodes: SystemFlowNode[], edges: SystemFlowEdge[]): GraphIndex {
  const nodeMap = new Map<string, SystemFlowNode>();
  const adj = new Map<string, string[]>();
  const revAdj = new Map<string, string[]>();
  const undirectedAdj = new Map<string, Set<string>>();

  for (const node of nodes) {
    nodeMap.set(node.id, node);
    adj.set(node.id, []);
    revAdj.set(node.id, []);
    undirectedAdj.set(node.id, new Set());
  }

  for (const edge of edges) {
    if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) continue;
    adj.get(edge.source)!.push(edge.target);
    revAdj.get(edge.target)!.push(edge.source);
    undirectedAdj.get(edge.source)!.add(edge.target);
    undirectedAdj.get(edge.target)!.add(edge.source);
  }

  // BFS from all client nodes (directed)
  const reachableFromClients = new Set<string>();
  const queue: string[] = [];
  for (const node of nodes) {
    if (nodeTypeOf(node) === 'client') {
      reachableFromClients.add(node.id);
      queue.push(node.id);
    }
  }
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (!reachableFromClients.has(next)) {
        reachableFromClients.add(next);
        queue.push(next);
      }
    }
  }

  return { nodeMap, adj, revAdj, undirectedAdj, reachableFromClients };
}

function canReachAny(
  graph: GraphIndex,
  nodes: SystemFlowNode[],
  sourceTypes: ComponentType[],
  targetTypes: ComponentType[],
  useReverse = false
): boolean {
  const sources = nodes.filter((n) => sourceTypes.includes(nodeTypeOf(n)));
  const targetSet = new Set(
    nodes.filter((n) => targetTypes.includes(nodeTypeOf(n))).map((n) => n.id)
  );
  if (sources.length === 0 || targetSet.size === 0) return false;

  const adjMap = useReverse ? graph.revAdj : graph.adj;
  const visited = new Set<string>();
  const queue: string[] = [];

  for (const s of sources) {
    visited.add(s.id);
    queue.push(s.id);
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adjMap.get(curr) ?? []) {
      if (targetSet.has(next)) return true;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  return false;
}

function findDirectEdgeViolations(
  nodes: SystemFlowNode[],
  edges: SystemFlowEdge[],
  graph: GraphIndex,
  sourceTypes: ComponentType[],
  targetTypes: ComponentType[]
): Array<{ sourceLabel: string; targetLabel: string }> {
  const violations: Array<{ sourceLabel: string; targetLabel: string }> = [];
  for (const edge of edges) {
    const s = graph.nodeMap.get(edge.source);
    const t = graph.nodeMap.get(edge.target);
    if (!s || !t) continue;
    if (sourceTypes.includes(nodeTypeOf(s)) && targetTypes.includes(nodeTypeOf(t))) {
      violations.push({
        sourceLabel: s.data.label || s.data.componentType,
        targetLabel: t.data.label || t.data.componentType,
      });
    }
  }
  return violations;
}

export function evaluateDeterministically(
  problem: SystemDesignProblem,
  nodes: SystemFlowNode[],
  edges: SystemFlowEdge[],
  scratchpad: ScratchpadState
): GradingResult {
  const start = performance.now();
  const safeNodes = Array.isArray(nodes) ? nodes : [];
  const safeEdges = Array.isArray(edges) ? edges : [];
  const safeScratchpad: ScratchpadState = {
    capacityMath: scratchpad?.capacityMath ?? '',
    apiContracts: scratchpad?.apiContracts ?? '',
    dataModel: scratchpad?.dataModel ?? '',
  };

  const componentsPresent: Record<string, number> = {};
  for (const node of safeNodes) {
    const type = nodeTypeOf(node);
    if (type) {
      componentsPresent[type] = (componentsPresent[type] ?? 0) + 1;
    }
  }

  const scratchpadCombined = [
    safeScratchpad.capacityMath,
    safeScratchpad.apiContracts,
    safeScratchpad.dataModel,
  ]
    .join('\n')
    .trim();
  const scratchpadWordCount = countWords(scratchpadCombined);

  const graph = buildGraphIndex(safeNodes, safeEdges);

  // Sanity & Completeness Gate
  if (safeNodes.length < 2) {
    const { tier, tierDescription } = getTier(0);
    return {
      mode: 'deterministic',
      provider: null,
      evaluatedAt: Date.now(),
      evaluationMs: Math.max(1, Math.round(performance.now() - start)),
      problemSlug: problem.slug,
      score: 0,
      rawEarnedPoints: 0,
      totalPossiblePoints: 100,
      penaltyPoints: 0,
      tier,
      tierDescription,
      passedCriteria: [],
      missedCriteria: problem.deterministicRules
        .filter((r) => !r.isAntiPattern)
        .map((r) => ({
          ruleId: r.id,
          category: r.category,
          title: r.title,
          status: 'fail' as const,
          pointsEarned: 0,
          pointsPossible: r.weight,
          feedback: r.failFeedback,
        })),
      antiPatterns: [
        {
          id: 'empty-canvas',
          severity: 'critical',
          title: 'Incomplete Architecture Canvas',
          description:
            'Your canvas is nearly empty. Drag a Client, App Server, and Storage component from the left palette (or click Load Starter Template) to begin.',
          penaltyPoints: 0,
        },
      ],
      nextStepSuggestion:
        'Click "Load Starter Template" or drag Client, Load Balancer, App Server, and Storage components onto the canvas and connect them.',
      summaryFeedback:
        'Your canvas is nearly empty. Drag a Client, App Server, and Storage component from the left palette to begin.',
      graphSummary: {
        nodeCount: safeNodes.length,
        edgeCount: safeEdges.length,
        reachableFromClient: graph.reachableFromClients.size,
        orphanedNodes: [],
        componentsPresent,
        scratchpadWordCount,
      },
    };
  }

  // Detect orphaned / disconnected nodes
  const hasClient = safeNodes.some((n) => nodeTypeOf(n) === 'client');
  const orphanedNodes = safeNodes
    .filter((node) => {
      const degree = graph.undirectedAdj.get(node.id)?.size ?? 0;
      if (degree === 0) return true;
      // Also flag nodes not reachable from any client if a client exists (ignoring edge-level DNS/CDN upstream or isolated clusters)
      if (hasClient && nodeTypeOf(node) !== 'client' && !graph.reachableFromClients.has(node.id)) {
        return true;
      }
      return false;
    })
    .map((n) => ({
      id: n.id,
      label: n.data.label || n.data.componentType,
      type: nodeTypeOf(n),
    }));

  const antiPatterns: AntiPatternAlert[] = [];
  let penaltyPoints = 0;

  // Orphan deduction: 5 points per disconnected node (capped at 25)
  if (orphanedNodes.length > 0) {
    const isolatedCount = orphanedNodes.filter(
      (o) => (graph.undirectedAdj.get(o.id)?.size ?? 0) === 0
    ).length;
    const unreachableOnly = orphanedNodes.length - isolatedCount;
    const orphanPenalty = Math.min(25, orphanedNodes.length * 5);
    penaltyPoints += orphanPenalty;
    antiPatterns.push({
      id: 'orphaned-nodes',
      severity: isolatedCount > 0 ? 'warning' : 'warning',
      title:
        isolatedCount > 0
          ? `${orphanedNodes.length} Disconnected / Unreachable Component${orphanedNodes.length > 1 ? 's' : ''}`
          : `${unreachableOnly} Component${unreachableOnly > 1 ? 's' : ''} Unreachable from Client`,
      description:
        isolatedCount > 0
          ? `These nodes are disconnected or unreachable via directed BFS from Client: ${orphanedNodes
              .map((o) => o.label)
              .join(', ')}. Wire them into your request or async flow (-5 pts each).`
          : `Directed path check from Client could not reach: ${orphanedNodes
              .map((o) => o.label)
              .join(', ')}. Check arrow directions so traffic flows outward from Client.`,
      affectedNodes: orphanedNodes.map((o) => o.label),
      penaltyPoints: orphanPenalty,
    });
  }

  // Global Single Point of Failure check for Medium / Hard problems
  if (problem.difficulty === 'Medium' || problem.difficulty === 'Hard') {
    const hasCompute = safeNodes.some((n) => {
      const t = nodeTypeOf(n);
      return t === 'app_server' || t === 'websocket_server';
    });
    const hasEdgeEntry = safeNodes.some((n) => {
      const t = nodeTypeOf(n);
      return t === 'load_balancer' || t === 'api_gateway' || t === 'rate_limiter';
    });
    if (hasCompute && !hasEdgeEntry) {
      const spofPenalty = 8;
      penaltyPoints += spofPenalty;
      antiPatterns.push({
        id: 'missing-lb-spof',
        severity: 'warning',
        title: 'Single Point of Failure (Missing Load Balancer / Gateway)',
        description: `On ${problem.difficulty} scale problems (${problem.scaleMetrics.targetScale}), placing compute servers directly behind Clients without a Load Balancer or API Gateway prevents horizontal scaling and Multi-AZ failover.`,
        penaltyPoints: spofPenalty,
      });
    }
  }

  // Missing Client check
  if (!hasClient) {
    antiPatterns.push({
      id: 'missing-client',
      severity: 'warning',
      title: 'Missing Client Entry Node',
      description:
        'Add a Client node to anchor your diagram and enable full end-to-end BFS reachability verification.',
      penaltyPoints: 5,
    });
    penaltyPoints += 5;
  }

  // Prepare node metadata corpus for keyword matching
  const nodeMetadataCorpus = safeNodes
    .map((n) => [n.data.label, n.data.sublabel ?? '', ...(n.data.tags ?? []), n.data.notes ?? ''].join(' '))
    .join('\n');

  const passedCriteria: CriterionResult[] = [];
  const missedCriteria: CriterionResult[] = [];
  let rawEarnedPoints = 0;
  let totalPossiblePoints = 0;
  let directDbRuleChecked = false;

  const evaluatePositiveRule = (rule: DeterministicRule): CriterionResult => {
    const { check } = rule;
    const sourceTypes = normalizeTypes(check.sourceComponent, check.sourceComponents);
    const targetTypes = normalizeTypes(check.targetComponent, check.targetComponents);

    switch (check.type) {
      case 'min_node_count': {
        const minCount = check.minCount ?? 3;
        const ok = safeNodes.length >= minCount;
        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: ok ? 'pass' : 'fail',
          pointsEarned: ok ? rule.weight : 0,
          pointsPossible: rule.weight,
          feedback: ok
            ? `${rule.passFeedback} (${safeNodes.length} components placed.)`
            : `${rule.failFeedback} (Currently ${safeNodes.length}/${minCount} components.)`,
        };
      }

      case 'has_component': {
        const minCount = check.minCount ?? 1;
        const count = safeNodes.filter((n) => targetTypes.includes(nodeTypeOf(n))).length;
        const ok = count >= minCount;
        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: ok ? 'pass' : 'fail',
          pointsEarned: ok ? rule.weight : 0,
          pointsPossible: rule.weight,
          feedback: ok
            ? `${rule.passFeedback} (Found ${count}.)`
            : rule.failFeedback,
        };
      }

      case 'edge_exists': {
        const forwardOk = canReachAny(graph, safeNodes, sourceTypes, targetTypes, false);
        if (forwardOk) {
          return {
            ruleId: rule.id,
            category: rule.category,
            title: rule.title,
            status: 'pass',
            pointsEarned: rule.weight,
            pointsPossible: rule.weight,
            feedback: rule.passFeedback,
          };
        }

        // Partial credit if edge exists in reverse direction
        const reverseOk = canReachAny(graph, safeNodes, sourceTypes, targetTypes, true);
        if (reverseOk) {
          const partialPts = Math.round(rule.weight * 0.5);
          return {
            ruleId: rule.id,
            category: rule.category,
            title: rule.title,
            status: 'partial',
            pointsEarned: partialPts,
            pointsPossible: rule.weight,
            feedback: `Both components are connected, but arrow direction appears reversed. Point edges from ${sourceTypes.join('/')} toward ${targetTypes.join('/')}.`,
          };
        }

        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: 'fail',
          pointsEarned: 0,
          pointsPossible: rule.weight,
          feedback: rule.failFeedback,
        };
      }

      case 'node_metadata_keyword': {
        const keywords = check.keywords ?? [];
        const matched = findMatchingKeywords(nodeMetadataCorpus, keywords);
        const ok = matched.length > 0;
        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: ok ? 'pass' : 'fail',
          pointsEarned: ok ? rule.weight : 0,
          pointsPossible: rule.weight,
          feedback: ok
            ? `${rule.passFeedback} (Detected: ${matched.slice(0, 4).join(', ')}.)`
            : rule.failFeedback,
        };
      }

      case 'scratchpad_keyword': {
        const keywords = check.keywords ?? [];
        const matched = findMatchingKeywords(scratchpadCombined, keywords);
        const ok = matched.length >= 1;
        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: ok ? 'pass' : 'fail',
          pointsEarned: ok ? rule.weight : 0,
          pointsPossible: rule.weight,
          feedback: ok
            ? `${rule.passFeedback} (Detected in Scratchpad: ${matched.slice(0, 4).join(', ')}.)`
            : rule.failFeedback,
        };
      }

      default:
        return {
          ruleId: rule.id,
          category: rule.category,
          title: rule.title,
          status: 'fail',
          pointsEarned: 0,
          pointsPossible: rule.weight,
          feedback: rule.failFeedback,
        };
    }
  };

  for (const rule of problem.deterministicRules) {
    if (rule.isAntiPattern && rule.check.type === 'no_direct_edge') {
      const sourceTypes = normalizeTypes(rule.check.sourceComponent, rule.check.sourceComponents);
      const targetTypes = normalizeTypes(rule.check.targetComponent, rule.check.targetComponents);
      if (sourceTypes.includes('client') && (targetTypes.includes('sql_db') || targetTypes.includes('nosql_db'))) {
        directDbRuleChecked = true;
      }
      const violations = findDirectEdgeViolations(safeNodes, safeEdges, graph, sourceTypes, targetTypes);
      if (violations.length > 0) {
        penaltyPoints += rule.weight;
        antiPatterns.push({
          id: rule.id,
          severity: 'critical',
          title: rule.title,
          description: `${rule.failFeedback} Detected direct edge${violations.length > 1 ? 's' : ''}: ${violations
            .map((v) => `${v.sourceLabel} → ${v.targetLabel}`)
            .join(', ')}.`,
          affectedNodes: violations.map((v) => `${v.sourceLabel} → ${v.targetLabel}`),
          penaltyPoints: rule.weight,
        });
      }
      continue;
    }

    totalPossiblePoints += rule.weight;
    const outcome = evaluatePositiveRule(rule);
    rawEarnedPoints += outcome.pointsEarned;
    if (outcome.status === 'pass') {
      passedCriteria.push(outcome);
    } else {
      missedCriteria.push(outcome);
    }
  }

  // Fallback global anti-pattern check: Client directly connected to DB/Cache
  if (!directDbRuleChecked) {
    const violations = findDirectEdgeViolations(
      safeNodes,
      safeEdges,
      graph,
      ['client'],
      ['sql_db', 'nosql_db', 'cache']
    );
    if (violations.length > 0) {
      penaltyPoints += 15;
      antiPatterns.push({
        id: 'global-client-direct-storage',
        severity: 'critical',
        title: 'Anti-Pattern: Client Directly Connected to Storage',
        description: `Clients should never access databases or caches directly. Route through an API Gateway or App Server: ${violations
          .map((v) => `${v.sourceLabel} → ${v.targetLabel}`)
          .join(', ')}.`,
        affectedNodes: violations.map((v) => `${v.sourceLabel} → ${v.targetLabel}`),
        penaltyPoints: 15,
      });
    }
  }

  // Compute normalized 0–100 score
  const normalizedBase =
    totalPossiblePoints > 0 ? (rawEarnedPoints / totalPossiblePoints) * 100 : 0;
  const score = clamp(Math.round(normalizedBase - penaltyPoints), 0, 100);
  const { tier, tierDescription } = getTier(score);

  // Determine #1 next step suggestion (critical anti-pattern first, else highest-weight missed rule)
  const criticalAnti = antiPatterns.find((a) => a.severity === 'critical');
  const topMissed = [...missedCriteria].sort(
    (a, b) => (b.pointsPossible - b.pointsEarned) - (a.pointsPossible - a.pointsEarned)
  )[0];

  let nextStepSuggestion =
    'Excellent work! Try expanding your Capacity Math, API Contracts, and failure-mode notes to push your architecture even closer to staff-level depth.';
  if (criticalAnti) {
    nextStepSuggestion = `Fix critical anti-pattern first: ${criticalAnti.title}. ${criticalAnti.description}`;
  } else if (topMissed) {
    nextStepSuggestion = `Highest-impact upgrade (+${topMissed.pointsPossible - topMissed.pointsEarned} pts): ${topMissed.title} — ${topMissed.feedback}`;
  }

  const summaryFeedback = `Evaluated ${safeNodes.length} components and ${safeEdges.length} connections (${graph.reachableFromClients.size} reachable from Client) across ${
    passedCriteria.length + missedCriteria.length
  } rubric checks. Passed ${passedCriteria.length}, missed/partial ${missedCriteria.length}, and flagged ${
    antiPatterns.length
  } structural alert${antiPatterns.length === 1 ? '' : 's'}.`;

  const graphSummary: GraphSummary = {
    nodeCount: safeNodes.length,
    edgeCount: safeEdges.length,
    reachableFromClient: graph.reachableFromClients.size,
    orphanedNodes,
    componentsPresent,
    scratchpadWordCount,
  };

  return {
    mode: 'deterministic',
    provider: null,
    evaluatedAt: Date.now(),
    evaluationMs: Math.max(1, Math.round(performance.now() - start)),
    problemSlug: problem.slug,
    score,
    rawEarnedPoints,
    totalPossiblePoints,
    penaltyPoints,
    tier,
    tierDescription,
    passedCriteria,
    missedCriteria,
    antiPatterns,
    nextStepSuggestion,
    summaryFeedback,
    graphSummary,
  };
}

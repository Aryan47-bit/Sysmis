import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEMS, DIFFICULTY_COUNTS, getProblemBySlug } from '../src/data/problems';
import { evaluateDeterministically } from '../src/lib/grading/deterministicEngine';
import { computeActivityStats, toLocalDateKey } from '../src/lib/stats/activityStats';
import type {
  ComponentType,
  ScratchpadState,
  SubmissionRecord,
  SystemDesignProblem,
  SystemFlowEdge,
  SystemFlowNode,
} from '../src/lib/grading/types';

const EMPTY_SCRATCHPAD: ScratchpadState = {
  capacityMath: '',
  apiContracts: '',
  dataModel: '',
};

function makeNode(
  id: string,
  componentType: ComponentType,
  extra?: { label?: string; tags?: string[]; notes?: string }
): SystemFlowNode {
  return {
    id,
    type: 'systemNode',
    position: { x: 0, y: 0 },
    data: {
      componentType,
      label: extra?.label ?? componentType,
      tags: extra?.tags ?? [],
      notes: extra?.notes ?? '',
    },
  };
}

function makeEdge(id: string, source: string, target: string): SystemFlowEdge {
  return { id, source, target };
}

function buildPassingSubmission(problem: SystemDesignProblem): {
  nodes: SystemFlowNode[];
  edges: SystemFlowEdge[];
  scratchpad: ScratchpadState;
} {
  const nodes: SystemFlowNode[] = [];
  const edges: SystemFlowEdge[] = [];
  const byType = new Map<ComponentType, SystemFlowNode[]>();
  const forbidden = new Set<string>();
  const metadataKeywords: string[] = [];
  const scratchpadKeywords: string[] = [];
  let minTotal = 4;

  for (const rule of problem.deterministicRules) {
    if (rule.isAntiPattern && rule.check.type === 'no_direct_edge') {
      const srcs = [
        ...(rule.check.sourceComponent ? [rule.check.sourceComponent] : []),
        ...(rule.check.sourceComponents ?? []),
      ];
      const tgts = [
        ...(rule.check.targetComponent ? [rule.check.targetComponent] : []),
        ...(rule.check.targetComponents ?? []),
      ];
      for (const s of srcs) {
        for (const t of tgts) forbidden.add(`${s}->${t}`);
      }
      continue;
    }
    if (rule.check.type === 'min_node_count') {
      minTotal = Math.max(minTotal, rule.check.minCount ?? 3);
    }
    if (rule.check.type === 'node_metadata_keyword') {
      const first = rule.check.keywords?.[0];
      if (first) metadataKeywords.push(first);
    }
    if (rule.check.type === 'scratchpad_keyword') {
      const first = rule.check.keywords?.[0];
      if (first) scratchpadKeywords.push(first);
    }
  }

  const ensureType = (type: ComponentType, count = 1): SystemFlowNode[] => {
    const existing = byType.get(type) ?? [];
    while (existing.length < count) {
      const n = makeNode(`${type}-${existing.length + 1}`, type);
      nodes.push(n);
      existing.push(n);
    }
    byType.set(type, existing);
    return existing;
  };

  // Core backbone so SPOF & reachability always pass
  const client = ensureType('client', 1)[0];
  const lb = ensureType('load_balancer', 1)[0];
  const app = ensureType('app_server', 1)[0];

  for (const rule of problem.deterministicRules) {
    if (rule.isAntiPattern) continue;
    const c = rule.check;
    if (c.type === 'has_component') {
      const t = c.targetComponent ?? c.targetComponents?.[0];
      if (t) ensureType(t, c.minCount ?? 1);
    } else if (c.type === 'edge_exists') {
      const s = c.sourceComponent ?? c.sourceComponents?.[0];
      const t = c.targetComponent ?? c.targetComponents?.[0];
      if (s) ensureType(s, 1);
      if (t) ensureType(t, 1);
    }
  }

  while (nodes.length < minTotal) {
    const fallbackType: ComponentType = byType.has('sql_db') ? 'cache' : 'sql_db';
    if (!byType.has(fallbackType)) {
      ensureType(fallbackType, 1);
    } else {
      const extra = makeNode(`extra-${nodes.length}`, 'app_server');
      nodes.push(extra);
      byType.get('app_server')!.push(extra);
    }
  }

  // Attach metadata keywords onto the app server
  app.data.notes = metadataKeywords.join(' ');

  const edgeKeys = new Set<string>();
  const addUniqueEdge = (src: SystemFlowNode, tgt: SystemFlowNode) => {
    if (src.id === tgt.id) return;
    const key = `${src.id}->${tgt.id}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push(makeEdge(`e-${edgeKeys.size}`, src.id, tgt.id));
  };

  // Always start with Client -> Load Balancer -> App Server
  addUniqueEdge(client, lb);
  addUniqueEdge(lb, app);

  // Add explicit required edges when safe
  const edgeSatisfied = new Set<string>();
  for (const rule of problem.deterministicRules) {
    if (rule.isAntiPattern || rule.check.type !== 'edge_exists') continue;
    const srcs = [
      ...(rule.check.sourceComponent ? [rule.check.sourceComponent] : []),
      ...(rule.check.sourceComponents ?? []),
    ];
    const tgts = [
      ...(rule.check.targetComponent ? [rule.check.targetComponent] : []),
      ...(rule.check.targetComponents ?? []),
    ];
    const sType = srcs[0];
    const tType = tgts[0];
    if (!sType || !tType) continue;
    const sNode = byType.get(sType)?.[0];
    const tNode = byType.get(tType)?.[0];
    if (sNode && tNode && !forbidden.has(`${sType}->${tType}`)) {
      // Avoid global direct client -> storage violation too
      const isGlobalBad =
        sType === 'client' && (tType === 'sql_db' || tType === 'nosql_db' || tType === 'cache');
      if (!isGlobalBad) {
        addUniqueEdge(sNode, tNode);
        edgeSatisfied.add(tNode.id);
      }
    }
  }

  // Wire any remaining nodes behind app_server (or behind message_queue if direct app->node is forbidden)
  for (const node of nodes) {
    if (node.id === client.id || node.id === lb.id || node.id === app.id) continue;
    const isAlreadyTargeted = edges.some((e) => e.target === node.id);
    if (isAlreadyTargeted || edgeSatisfied.has(node.id)) continue;

    if (!forbidden.has(`app_server->${node.data.componentType}`)) {
      addUniqueEdge(app, node);
    } else if (byType.has('message_queue') && !forbidden.has(`message_queue->${node.data.componentType}`)) {
      addUniqueEdge(byType.get('message_queue')![0], node);
    } else {
      addUniqueEdge(lb, node);
    }
  }

  const scratchpad: ScratchpadState = {
    capacityMath: scratchpadKeywords.join(' '),
    apiContracts: '',
    dataModel: '',
  };

  return { nodes, edges, scratchpad };
}

function makeSubmission(slug: string, score: number, timestamp: number): SubmissionRecord {
  return {
    id: `sub-${slug}-${timestamp}`,
    problemSlug: slug,
    timestamp,
    snapshot: {
      nodes: [],
      edges: [],
      scratchpad: EMPTY_SCRATCHPAD,
    },
    result: {
      mode: 'deterministic',
      provider: null,
      evaluatedAt: timestamp,
      evaluationMs: 1,
      problemSlug: slug,
      score,
      rawEarnedPoints: score,
      totalPossiblePoints: 100,
      penaltyPoints: 0,
      tier: 'Test',
      tierDescription: 'Test',
      passedCriteria: [],
      missedCriteria: [],
      antiPatterns: [],
      nextStepSuggestion: '',
      summaryFeedback: '',
      graphSummary: {
        nodeCount: 3,
        edgeCount: 2,
        reachableFromClient: 3,
        orphanedNodes: [],
        componentsPresent: {},
        scratchpadWordCount: 0,
      },
    },
  };
}

describe('Problem bank integrity', () => {
  it('contains 60 unique problems with 15 Easy, 35 Medium, and 10 Hard', () => {
    assert.equal(PROBLEMS.length, 60);
    assert.deepEqual(DIFFICULTY_COUNTS, { Easy: 15, Medium: 35, Hard: 10, Total: 60 });
    const slugs = new Set(PROBLEMS.map((p) => p.slug));
    assert.equal(slugs.size, 60);
  });
});

describe('Deterministic grading engine', () => {
  it('scores empty canvas as 0 with empty-canvas alert across all 60 problems', () => {
    for (const problem of PROBLEMS) {
      const result = evaluateDeterministically(problem, [], [], EMPTY_SCRATCHPAD);
      assert.equal(result.mode, 'deterministic', `mode for ${problem.slug}`);
      assert.equal(result.score, 0, `empty score for ${problem.slug}`);
      assert.equal(result.antiPatterns[0]?.id, 'empty-canvas', `alert for ${problem.slug}`);
    }
  });

  it('flags direct client -> sql_db anti-pattern with -15 penalty', () => {
    const urlShortener = getProblemBySlug('url-shortener');
    assert.ok(urlShortener);
    const nodes = [makeNode('c1', 'client'), makeNode('db1', 'sql_db')];
    const edges = [makeEdge('e1', 'c1', 'db1')];
    const result = evaluateDeterministically(urlShortener, nodes, edges, EMPTY_SCRATCHPAD);
    const directAlert = result.antiPatterns.find((a) => a.penaltyPoints === 15);
    assert.ok(directAlert, 'expected -15 direct client->DB penalty');
    assert.equal(directAlert.severity, 'critical');
  });

  it('deducts 5 points for an orphaned node', () => {
    const urlShortener = getProblemBySlug('url-shortener');
    assert.ok(urlShortener);
    const nodes = [
      makeNode('c1', 'client'),
      makeNode('a1', 'app_server'),
      makeNode('db1', 'sql_db'),
      makeNode('orphan1', 'cache'),
    ];
    const edges = [makeEdge('e1', 'c1', 'a1'), makeEdge('e2', 'a1', 'db1')];
    const result = evaluateDeterministically(urlShortener, nodes, edges, EMPTY_SCRATCHPAD);
    assert.equal(result.graphSummary.orphanedNodes.length, 1);
    const orphanAlert = result.antiPatterns.find((a) => a.id === 'orphaned-nodes');
    assert.ok(orphanAlert);
    assert.equal(orphanAlert.penaltyPoints, 5);
  });

  it('gives 50% partial credit for reversed edge direction', () => {
    const urlShortener = getProblemBySlug('url-shortener');
    assert.ok(urlShortener);
    const nodes = [makeNode('c1', 'client'), makeNode('lb1', 'load_balancer'), makeNode('a1', 'app_server')];
    // Reversed edge: app_server -> client instead of client -> app_server
    const edges = [makeEdge('e1', 'a1', 'lb1'), makeEdge('e2', 'lb1', 'c1')];
    const result = evaluateDeterministically(urlShortener, nodes, edges, EMPTY_SCRATCHPAD);
    const partial = result.missedCriteria.find((c) => c.status === 'partial');
    assert.ok(partial, 'expected at least one partial reversed-edge criterion');
    assert.equal(partial.pointsEarned, Math.round(partial.pointsPossible * 0.5));
  });

  it('scores strong synthetic architectures cleanly with zero anti-patterns on all 60 problems', () => {
    for (const problem of PROBLEMS) {
      const { nodes, edges, scratchpad } = buildPassingSubmission(problem);
      const result = evaluateDeterministically(problem, nodes, edges, scratchpad);
      assert.equal(
        result.graphSummary.orphanedNodes.length,
        0,
        `unexpected orphan in synthetic ${problem.slug}: ${result.graphSummary.orphanedNodes
          .map((o) => o.label)
          .join(', ')}`
      );
      assert.equal(
        result.antiPatterns.length,
        0,
        `unexpected anti-patterns in synthetic ${problem.slug}: ${result.antiPatterns
          .map((a) => a.title)
          .join('; ')}`
      );
      assert.ok(result.score >= 85, `expected >= 85 for ${problem.slug}, got ${result.score}`);
    }
  });
});

describe('Activity stats & streak calculations', () => {
  const daysAgo = (n: number): number => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d.getTime();
  };

  it('returns zeroed state and 52x7 heatmap grid when empty', () => {
    const stats = computeActivityStats({}, PROBLEMS);
    assert.equal(stats.currentStreak, 0);
    assert.equal(stats.longestStreak, 0);
    assert.equal(stats.streakAtRisk, false);
    assert.equal(stats.solvedCount, 0);
    assert.equal(stats.weeks.length, 52);
    assert.ok(stats.weeks.every((col) => col.length === 7));
  });

  it('marks streakAtRisk when yesterday is active and today is empty', () => {
    const stats = computeActivityStats(
      { 'url-shortener': [makeSubmission('url-shortener', 85, daysAgo(1))] },
      PROBLEMS
    );
    assert.equal(stats.currentStreak, 1);
    assert.equal(stats.streakAtRisk, true);
    assert.equal(stats.solvedCount, 1);
  });

  it('counts consecutive yesterday + today submissions as streak of 2', () => {
    const stats = computeActivityStats(
      {
        'url-shortener': [
          makeSubmission('url-shortener', 70, daysAgo(1)),
          makeSubmission('url-shortener', 90, daysAgo(0)),
        ],
      },
      PROBLEMS
    );
    assert.equal(stats.currentStreak, 2);
    assert.equal(stats.longestStreak, 2);
    assert.equal(stats.streakAtRisk, false);
    assert.equal(stats.lastActiveDateKey, toLocalDateKey(new Date()));
  });

  it('preserves longestStreak across a missed-day gap', () => {
    const stats = computeActivityStats(
      {
        'url-shortener': [
          makeSubmission('url-shortener', 82, daysAgo(10)),
          makeSubmission('url-shortener', 82, daysAgo(9)),
          makeSubmission('url-shortener', 82, daysAgo(8)),
          makeSubmission('url-shortener', 82, daysAgo(7)),
          makeSubmission('url-shortener', 82, daysAgo(0)),
        ],
      },
      PROBLEMS
    );
    assert.equal(stats.currentStreak, 1);
    assert.equal(stats.longestStreak, 4);
  });
});

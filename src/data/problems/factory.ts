import type {
  ComponentType,
  DeterministicRule,
  SystemDesignProblem,
  TrackId,
  VisualStep,
  VisualStepEdge,
  VisualStepNode,
} from '@/lib/grading/types';

export interface BlueprintNode {
  type: ComponentType;
  label: string;
  sublabel: string;
  status?: 'normal' | 'bottleneck' | 'healthy';
  latencyBadge?: string;
}

export interface BlueprintEdge {
  from: number;
  to: number;
  label: string;
  trafficStatus?: 'normal' | 'congested' | 'optimized';
}

export interface BlueprintStep {
  title: string;
  description: string;
  metricsBadge: string;
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
}

export interface ProblemBlueprint {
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
  envelopeHints: Array<{ title: string; detail: string }>;
  // Architecture choices driving starter template, visual steps & deterministic rules
  entryLayer: ComponentType; // e.g., load_balancer | api_gateway | rate_limiter
  coreCompute: ComponentType; // e.g., app_server | websocket_server
  primaryStore: ComponentType; // e.g., sql_db | nosql_db | object_storage | search_index
  secondaryStore?: ComponentType; // e.g., cache | message_queue | object_storage | search_index | worker
  extraComponent?: ComponentType; // e.g., worker | cdn | message_queue | cache
  nodeKeywords: string[];
  scratchpadKeywords: string[];
  starterComputeLabel: string;
  // Bespoke visual explainer steps (or clean 4-step synthesis from problem domain specs)
  bottleneckNarrative: {
    step1: { title: string; desc: string; metric: string; edgeLabel: string; dbLabel: string; dbSub: string };
    step2: { title: string; desc: string; metric: string; badge: string; edgeLabel: string };
    step3: { title: string; desc: string; metric: string; issueTitle: string; issueSub: string; badge: string };
    step4: { title: string; desc: string; metric: string; badge: string };
  };
  solutionNarrative: {
    step1: { title: string; desc: string; metric: string; edgeLabel: string };
    step2: { title: string; desc: string; metric: string; compLabel: string; compSub: string; badge: string; edgeLabel: string };
    step3: { title: string; desc: string; metric: string; storeLabel: string; storeSub: string; badge: string };
    step4: { title: string; desc: string; metric: string; extraLabel: string; extraSub: string; badge: string };
  };
  editorial: {
    apiSpec: string;
    schemaSpec: string;
    capacityRows: Array<[string, string, string]>;
    tradeOffs: string[];
  };
  llmFocus: string;
}

function layoutNodesForStep(raw: BlueprintNode[], prefix: string): VisualStepNode[] {
  const n = raw.length;
  const xStart = 10;
  const xGap = n <= 3 ? 195 : n === 4 ? 175 : 155;

  return raw.map((item, idx) => {
    let x = xStart + idx * xGap;
    let y = 115;

    if (n === 4 && idx >= 2) {
      x = xStart + 2 * 185;
      y = idx === 2 ? 35 : 190;
    } else if (n === 5 && idx >= 3) {
      x = xStart + 3 * 165;
      y = idx === 3 ? 35 : 195;
    } else if (n >= 6) {
      if (idx < 3) {
        x = xStart + idx * 155;
        y = 120;
      } else if (idx < 6) {
        x = xStart + 3 * 155;
        y = idx === 3 ? 20 : idx === 4 ? 120 : 220;
      } else {
        x = xStart + 4 * 155;
        y = 220;
      }
    }

    return {
      id: `${prefix}-n${idx}`,
      type: item.type,
      label: item.label,
      sublabel: item.sublabel,
      status: item.status ?? 'normal',
      latencyBadge: item.latencyBadge,
      position: { x, y },
    };
  });
}

function makeStep(stepNumber: number, spec: BlueprintStep, prefix: string): VisualStep {
  const nodes = layoutNodesForStep(spec.nodes, prefix);
  const edges: VisualStepEdge[] = spec.edges
    .filter((e) => nodes[e.from] && nodes[e.to])
    .map((e, idx) => ({
      id: `${prefix}-e${idx}`,
      source: nodes[e.from].id,
      target: nodes[e.to].id,
      label: e.label,
      animated: true,
      trafficStatus: e.trafficStatus ?? 'normal',
    }));

  return {
    stepNumber,
    title: spec.title,
    description: spec.description,
    metricsBadge: spec.metricsBadge,
    nodes,
    edges,
  };
}

function componentDisplayName(type: ComponentType): string {
  switch (type) {
    case 'client': return 'Client';
    case 'dns': return 'DNS';
    case 'cdn': return 'Edge CDN';
    case 'load_balancer': return 'Load Balancer';
    case 'api_gateway': return 'API Gateway';
    case 'rate_limiter': return 'Rate Limiter';
    case 'app_server': return 'App Server';
    case 'worker': return 'Async Worker';
    case 'sql_db': return 'SQL DB';
    case 'nosql_db': return 'NoSQL DB';
    case 'cache': return 'Redis Cache';
    case 'object_storage': return 'Object Storage';
    case 'search_index': return 'Search Index';
    case 'message_queue': return 'Message Queue';
    case 'websocket_server': return 'WebSocket Fleet';
  }
}

function withArticle(phrase: string): string {
  return /^[aeiou]/i.test(phrase) ? `an ${phrase}` : `a ${phrase}`;
}

export function buildProblemFromBlueprint(bp: ProblemBlueprint): SystemDesignProblem {
  const p = bp.slug;
  const secondary: ComponentType = bp.secondaryStore ?? 'cache';
  const extra: ComponentType =
    bp.extraComponent ??
    (bp.difficulty === 'Easy' ? 'cdn' : bp.secondaryStore === 'message_queue' ? 'worker' : 'message_queue');

  const problemOverviewSteps: VisualStep[] = [
    makeStep(
      1,
      {
        title: bp.bottleneckNarrative.step1.title,
        description: bp.bottleneckNarrative.step1.desc,
        metricsBadge: bp.bottleneckNarrative.step1.metric,
        nodes: [
          { type: 'client', label: 'Users', sublabel: bp.scaleMetrics.readQps, status: 'normal' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Single Node', status: 'normal' },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: bp.bottleneckNarrative.step1.dbSub, status: 'normal' },
        ],
        edges: [
          { from: 0, to: 1, label: bp.bottleneckNarrative.step1.edgeLabel, trafficStatus: 'normal' },
          { from: 1, to: 2, label: 'Direct Query', trafficStatus: 'normal' },
        ],
      },
      `${p}-o1`
    ),
    makeStep(
      2,
      {
        title: bp.bottleneckNarrative.step2.title,
        description: bp.bottleneckNarrative.step2.desc,
        metricsBadge: bp.bottleneckNarrative.step2.metric,
        nodes: [
          { type: 'client', label: 'Traffic Spike', sublabel: bp.scaleMetrics.targetScale, status: 'normal' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Saturated', status: 'bottleneck', latencyBadge: bp.bottleneckNarrative.step2.badge },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: 'Pool Exhausted', status: 'bottleneck', latencyBadge: 'Hot Path' },
        ],
        edges: [
          { from: 0, to: 1, label: bp.bottleneckNarrative.step2.edgeLabel, trafficStatus: 'congested' },
          { from: 1, to: 2, label: 'Overload', trafficStatus: 'congested' },
        ],
      },
      `${p}-o2`
    ),
    makeStep(
      3,
      {
        title: bp.bottleneckNarrative.step3.title,
        description: bp.bottleneckNarrative.step3.desc,
        metricsBadge: bp.bottleneckNarrative.step3.metric,
        nodes: [
          { type: 'client', label: 'Clients', sublabel: 'Concurrent Ops', status: 'normal' },
          { type: bp.coreCompute, label: bp.bottleneckNarrative.step3.issueTitle, sublabel: bp.bottleneckNarrative.step3.issueSub, status: 'bottleneck', latencyBadge: bp.bottleneckNarrative.step3.badge },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: 'Contention', status: 'bottleneck', latencyBadge: 'Degraded' },
        ],
        edges: [
          { from: 0, to: 1, label: 'Burst', trafficStatus: 'congested' },
          { from: 1, to: 2, label: 'Retries', trafficStatus: 'congested' },
        ],
      },
      `${p}-o3`
    ),
    makeStep(
      4,
      {
        title: bp.bottleneckNarrative.step4.title,
        description: bp.bottleneckNarrative.step4.desc,
        metricsBadge: bp.bottleneckNarrative.step4.metric,
        nodes: [
          { type: 'client', label: 'Global Users', sublabel: 'HTTP 503', status: 'bottleneck', latencyBadge: 'Timeout' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Cascading Fail', status: 'bottleneck', latencyBadge: bp.bottleneckNarrative.step4.badge },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: 'Unavailable', status: 'bottleneck', latencyBadge: 'Outage' },
        ],
        edges: [
          { from: 0, to: 1, label: '503 Drop', trafficStatus: 'congested' },
          { from: 1, to: 2, label: 'Stalled', trafficStatus: 'congested' },
        ],
      },
      `${p}-o4`
    ),
  ];

  const solutionWalkthroughSteps: VisualStep[] = [
    makeStep(
      1,
      {
        title: bp.solutionNarrative.step1.title,
        description: bp.solutionNarrative.step1.desc,
        metricsBadge: bp.solutionNarrative.step1.metric,
        nodes: [
          { type: 'client', label: 'Clients', sublabel: bp.scaleMetrics.dau, status: 'normal' },
          { type: bp.entryLayer, label: componentDisplayName(bp.entryLayer), sublabel: 'Multi-AZ Edge', status: 'healthy' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Stateless Fleet', status: 'healthy' },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: 'Needs Shield', status: 'bottleneck', latencyBadge: 'Hot' },
        ],
        edges: [
          { from: 0, to: 1, label: bp.solutionNarrative.step1.edgeLabel, trafficStatus: 'optimized' },
          { from: 1, to: 2, label: 'Balanced', trafficStatus: 'optimized' },
          { from: 2, to: 3, label: 'Heavy IO', trafficStatus: 'congested' },
        ],
      },
      `${p}-s1`
    ),
    makeStep(
      2,
      {
        title: bp.solutionNarrative.step2.title,
        description: bp.solutionNarrative.step2.desc,
        metricsBadge: bp.solutionNarrative.step2.metric,
        nodes: [
          { type: bp.entryLayer, label: componentDisplayName(bp.entryLayer), sublabel: 'Multi-AZ', status: 'healthy' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Scaled', status: 'healthy' },
          { type: secondary, label: bp.solutionNarrative.step2.compLabel, sublabel: bp.solutionNarrative.step2.compSub, status: 'healthy', latencyBadge: bp.solutionNarrative.step2.badge },
          { type: bp.primaryStore, label: bp.bottleneckNarrative.step1.dbLabel, sublabel: 'Shielded', status: 'healthy' },
        ],
        edges: [
          { from: 0, to: 1, label: 'Route', trafficStatus: 'optimized' },
          { from: 1, to: 2, label: bp.solutionNarrative.step2.edgeLabel, trafficStatus: 'optimized' },
          { from: 1, to: 3, label: 'Canonical', trafficStatus: 'normal' },
        ],
      },
      `${p}-s2`
    ),
    makeStep(
      3,
      {
        title: bp.solutionNarrative.step3.title,
        description: bp.solutionNarrative.step3.desc,
        metricsBadge: bp.solutionNarrative.step3.metric,
        nodes: [
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: 'Partition-Aware', status: 'healthy' },
          { type: secondary, label: bp.solutionNarrative.step2.compLabel, sublabel: bp.solutionNarrative.step2.compSub, status: 'healthy' },
          { type: bp.primaryStore, label: bp.solutionNarrative.step3.storeLabel, sublabel: bp.solutionNarrative.step3.storeSub, status: 'healthy', latencyBadge: bp.solutionNarrative.step3.badge },
        ],
        edges: [
          { from: 0, to: 1, label: 'Fast Path', trafficStatus: 'optimized' },
          { from: 0, to: 2, label: 'Partitioned', trafficStatus: 'optimized' },
        ],
      },
      `${p}-s3`
    ),
    makeStep(
      4,
      {
        title: bp.solutionNarrative.step4.title,
        description: bp.solutionNarrative.step4.desc,
        metricsBadge: bp.solutionNarrative.step4.metric,
        nodes: [
          { type: 'client', label: 'Users', sublabel: bp.scaleMetrics.readQps, status: 'healthy' },
          { type: bp.entryLayer, label: componentDisplayName(bp.entryLayer), sublabel: 'Edge Shield', status: 'healthy' },
          { type: bp.coreCompute, label: bp.starterComputeLabel, sublabel: bp.scaleMetrics.latencySla, status: 'healthy', latencyBadge: bp.solutionNarrative.step4.badge },
          { type: secondary, label: bp.solutionNarrative.step2.compLabel, sublabel: bp.solutionNarrative.step2.compSub, status: 'healthy' },
          { type: bp.primaryStore, label: bp.solutionNarrative.step3.storeLabel, sublabel: bp.solutionNarrative.step3.storeSub, status: 'healthy' },
          { type: extra, label: bp.solutionNarrative.step4.extraLabel, sublabel: bp.solutionNarrative.step4.extraSub, status: 'healthy' },
        ],
        edges: [
          { from: 0, to: 1, label: 'HTTPS', trafficStatus: 'optimized' },
          { from: 1, to: 2, label: 'Route', trafficStatus: 'optimized' },
          { from: 2, to: 3, label: 'Hot Path', trafficStatus: 'optimized' },
          { from: 2, to: 4, label: 'Persist', trafficStatus: 'optimized' },
          { from: 2, to: 5, label: 'Offload', trafficStatus: 'optimized' },
        ],
      },
      `${p}-s4`
    ),
  ];

  // Build deterministic rules summing to exactly 100 positive points + 15pt anti-pattern penalty
  const edgeTargets: ComponentType[] =
    bp.entryLayer === 'load_balancer' || bp.entryLayer === 'api_gateway'
      ? ['load_balancer', 'api_gateway']
      : [bp.entryLayer, 'load_balancer', 'api_gateway'];

  const deterministicRules: DeterministicRule[] = [
    {
      id: `${p}-edge`,
      category: 'topology',
      title: `Entry Layer (${componentDisplayName(bp.entryLayer)})`,
      description: `Client requests must pass through ${withArticle(componentDisplayName(bp.entryLayer))} (or Load Balancer / API Gateway) for horizontal scaling and failover.`,
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponents: edgeTargets,
      },
      passFeedback: `Client traffic enters through a resilient ${componentDisplayName(bp.entryLayer)} layer.`,
      failFeedback: `Route Client traffic through ${withArticle(componentDisplayName(bp.entryLayer))} (or Load Balancer / API Gateway) instead of hitting compute directly.`,
    },
    {
      id: `${p}-compute`,
      category: 'topology',
      title: `Reachable ${componentDisplayName(bp.coreCompute)} Layer`,
      description: `Traffic must reach ${withArticle(componentDisplayName(bp.coreCompute))} handling core business logic.`,
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponent: bp.coreCompute,
      },
      passFeedback: `Requests cleanly traverse to your ${componentDisplayName(bp.coreCompute)} fleet.`,
      failFeedback: `Connect your entry layer to ${withArticle(componentDisplayName(bp.coreCompute))} node (${bp.starterComputeLabel}).`,
    },
    {
      id: `${p}-primary-store`,
      category: 'component',
      title: `Primary Store (${componentDisplayName(bp.primaryStore)})`,
      description: `Connect ${withArticle(componentDisplayName(bp.primaryStore))} (or equivalent persistent store) downstream of compute.`,
      weight: 20,
      check: {
        type: 'edge_exists',
        sourceComponent: bp.coreCompute,
        targetComponents:
          bp.primaryStore === 'sql_db' || bp.primaryStore === 'nosql_db'
            ? [bp.primaryStore, bp.primaryStore === 'sql_db' ? 'nosql_db' : 'sql_db']
            : [bp.primaryStore],
      },
      passFeedback: `${componentDisplayName(bp.primaryStore)} is properly wired behind your compute tier.`,
      failFeedback: `Connect ${withArticle(componentDisplayName(bp.primaryStore))} downstream of your ${componentDisplayName(bp.coreCompute)}.`,
    },
    {
      id: `${p}-secondary-opt`,
      category: 'scaling',
      title: `Scaling Component (${componentDisplayName(secondary)})`,
      description: `Introduce ${componentDisplayName(secondary)} to eliminate the primary bottleneck at ${bp.scaleMetrics.targetScale}.`,
      weight: 15,
      check: {
        type: 'has_component',
        targetComponent: secondary,
        minCount: 1,
      },
      passFeedback: `${componentDisplayName(secondary)} relieves load on the primary store and protects SLA (${bp.scaleMetrics.latencySla}).`,
      failFeedback: `Add ${withArticle(componentDisplayName(secondary))} node to handle ${bp.shortTitle} scaling pressure.`,
    },
    {
      id: `${p}-extra-opt`,
      category: 'scaling',
      title: `Resilience / Offload (${componentDisplayName(extra)})`,
      description: `Include ${withArticle(componentDisplayName(extra))} component to decouple or edge-cache secondary workloads.`,
      weight: 10,
      check: {
        type: 'has_component',
        targetComponents:
          extra === 'worker' || extra === 'message_queue'
            ? ['worker', 'message_queue']
            : [extra],
        minCount: 1,
      },
      passFeedback: `${componentDisplayName(extra)} decouples expensive work off the critical request path.`,
      failFeedback: `Add ${withArticle(componentDisplayName(extra))} node to offload secondary/edge workloads.`,
    },
    {
      id: `${p}-node-kw`,
      category: 'data_consistency',
      title: 'Architecture Pattern & Config Annotations',
      description: `Tag or note key concepts (${bp.nodeKeywords.slice(0, 4).join(', ')}) inside Node Inspector.`,
      weight: 15,
      check: {
        type: 'node_metadata_keyword',
        keywords: bp.nodeKeywords,
      },
      passFeedback: 'Node metadata clearly explains key scaling, partitioning, or consistency choices.',
      failFeedback: `Open Node Inspector and annotate key choices such as: ${bp.nodeKeywords.slice(0, 5).join(', ')}.`,
    },
    {
      id: `${p}-scratchpad`,
      category: 'scratchpad',
      title: 'API / Schema / Capacity Notes in Scratchpad',
      description: `Document concrete contracts or schema terms (${bp.scratchpadKeywords.slice(0, 4).join(', ')}) in the bottom Scratchpad.`,
      weight: 10,
      check: {
        type: 'scratchpad_keyword',
        keywords: bp.scratchpadKeywords,
      },
      passFeedback: 'Scratchpad documents concrete API, schema, or capacity math details.',
      failFeedback: `Use the Scratchpad tabs to note key concepts like: ${bp.scratchpadKeywords.slice(0, 5).join(', ')}.`,
    },
    {
      id: `${p}-no-direct-db`,
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to Storage',
      description: 'Clients must never read or write databases or caches directly.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['sql_db', 'nosql_db', 'cache'],
      },
      passFeedback: 'No direct client-to-storage connections detected.',
      failFeedback: 'Critical security flaw: Client connects directly to storage/cache. Route through your API/compute layer.',
    },
  ];

  const capacityTable = bp.editorial.capacityRows
    .map(([k, v, r]) => `| ${k} | ${v} | ${r} |`)
    .join('\n');

  const tradeOffBullets = bp.editorial.tradeOffs.map((t) => `- ${t}`).join('\n');

  const editorialMarkdown = `# Editorial: ${bp.title}

${bp.summary}

## 1. Capacity Math
| Metric | Estimate | Notes |
| --- | --- | --- |
${capacityTable}

## 2. API Contracts
\`\`\`http
${bp.editorial.apiSpec.trim()}
\`\`\`

## 3. Data Model & Partitioning
\`\`\`sql
${bp.editorial.schemaSpec.trim()}
\`\`\`

## 4. Key Architectural Trade-Offs
${tradeOffBullets}`;

  return {
    id: `prob-${bp.slug}`,
    slug: bp.slug,
    order: bp.order,
    title: bp.title,
    shortTitle: bp.shortTitle,
    difficulty: bp.difficulty,
    track: bp.track,
    category: bp.category,
    acceptanceRate: bp.acceptanceRate,
    scaleMetrics: bp.scaleMetrics,
    summary: bp.summary,
    functionalRequirements: bp.functionalRequirements,
    nonFunctionalRequirements: bp.nonFunctionalRequirements,
    envelopeHints: bp.envelopeHints,
    starterTemplate: {
      nodes: [
        {
          id: `${p}-c`,
          type: 'client',
          label: 'Client',
          sublabel: bp.scaleMetrics.dau,
          tags: ['HTTPS'],
          notes: `Users interacting with ${bp.shortTitle}.`,
          position: { x: 40, y: 200 },
        },
        {
          id: `${p}-entry`,
          type: bp.entryLayer,
          label: componentDisplayName(bp.entryLayer),
          sublabel: 'Multi-AZ Edge',
          tags: ['Multi-AZ'],
          notes: '',
          position: { x: 270, y: 200 },
        },
        {
          id: `${p}-app`,
          type: bp.coreCompute,
          label: bp.starterComputeLabel,
          sublabel: 'Stateless Fleet',
          tags: ['Stateless'],
          notes: '',
          position: { x: 510, y: 200 },
        },
      ],
      edges: [
        { id: `${p}-e1`, source: `${p}-c`, target: `${p}-entry`, label: 'HTTPS' },
        { id: `${p}-e2`, source: `${p}-entry`, target: `${p}-app`, label: 'Route' },
      ],
    },
    visualExplanation: {
      problemOverviewSteps,
      solutionWalkthroughSteps,
    },
    editorialMarkdown,
    deterministicRules,
    llmRubricPrompt: bp.llmFocus,
  };
}

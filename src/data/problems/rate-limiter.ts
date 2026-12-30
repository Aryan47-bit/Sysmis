import type { SystemDesignProblem } from '@/lib/grading/types';

export const rateLimiterProblem: SystemDesignProblem = {
  id: 'prob-rate-limiter',
  slug: 'rate-limiter',
  order: 2,
  title: 'Design a Distributed Rate Limiter',
  shortTitle: 'Rate Limiter',
  difficulty: 'Medium',
  track: 'foundations',
  category: ['Networking', 'Caching', 'Concurrency'],
  acceptanceRate: '58.6%',
  scaleMetrics: {
    dau: '100M API Users',
    readQps: '50K RPS',
    writeQps: '50K Checks/s',
    latencySla: '< 5ms overhead',
    targetScale: '50K RPS',
  },
  summary:
    'Design a globally distributed API rate limiter that throttles abusive clients across a fleet of stateless API gateways with sub-5ms overhead, atomic counter updates, and graceful fail-open behavior.',
  functionalRequirements: [
    'Enforce configurable limits per user ID, IP address, API key, or route (e.g., 100 req/min).',
    'Return HTTP 429 Too Many Requests with X-RateLimit-Remaining and Retry-After headers when throttled.',
    'Support dynamic rule updates without redeploying gateways.',
    'Handle multi-instance clusters accurately so users cannot bypass limits by hitting different servers.',
  ],
  nonFunctionalRequirements: [
    'Ultra-low latency overhead: rate check p99 must add less than 5ms.',
    'High accuracy under bursts: prevent race conditions when concurrent requests update the same counter.',
    'High availability & resilience: fail-open (allow traffic) or fall back to local memory if Redis becomes unreachable.',
    'Low memory footprint per active client key.',
  ],
  envelopeHints: [
    {
      title: 'Memory Footprint',
      detail: '10M active API keys × ~64 bytes per sliding-window/token-bucket entry ≈ 640 MB RAM — trivially fits in a replicated Redis cluster.',
    },
    {
      title: 'Latency Budget',
      detail: 'Network hop to local in-AZ Redis takes ~0.5–1ms. Running a single atomic Lua script keeps total overhead under 2–3ms p99.',
    },
    {
      title: 'Race Condition Math',
      detail: 'A naive GET -> check -> SET sequence loses concurrent increments across 20 gateway pods. Use Redis Lua scripts or atomic INCR+EXPIRE to serialize per key.',
    },
  ],
  starterTemplate: {
    nodes: [
      {
        id: 'rl-client',
        type: 'client',
        label: 'API Clients',
        sublabel: '50K Burst RPS',
        tags: ['HTTPS'],
        notes: 'External callers sending authenticated API requests.',
        position: { x: 60, y: 210 },
      },
      {
        id: 'rl-lb',
        type: 'load_balancer',
        label: 'Load Balancer',
        sublabel: 'L7 Anycast',
        tags: ['Multi-AZ'],
        notes: '',
        position: { x: 290, y: 210 },
      },
      {
        id: 'rl-app',
        type: 'app_server',
        label: 'Backend APIs',
        sublabel: 'Microservices',
        tags: ['Stateless'],
        notes: '',
        position: { x: 560, y: 210 },
      },
    ],
    edges: [
      { id: 'rl-e1', source: 'rl-client', target: 'rl-lb', label: 'API Req' },
      { id: 'rl-e2', source: 'rl-lb', target: 'rl-app', label: 'Forward' },
    ],
  },
  visualExplanation: {
    problemOverviewSteps: [
      {
        stepNumber: 1,
        title: 'Unprotected 50K RPS Burst Traffic',
        description:
          'A misbehaving botnet floods the API with 50,000 requests per second. Without edge throttling, every malicious packet reaches expensive downstream microservices.',
        metricsBadge: 'Burst: 50K RPS | Legit Traffic: Dropped | p99: 4,200ms',
        nodes: [
          { id: 'ro1-c', type: 'client', label: 'Bot + Users', sublabel: '50K Burst RPS', status: 'bottleneck', latencyBadge: 'DDoS Spike', position: { x: 20, y: 120 } },
          { id: 'ro1-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'No Throttling', status: 'normal', position: { x: 215, y: 120 } },
          { id: 'ro1-app', type: 'app_server', label: 'App Fleet', sublabel: 'Overloaded', status: 'bottleneck', latencyBadge: '4.2s p99', position: { x: 410, y: 120 } },
        ],
        edges: [
          { id: 'roe1-1', source: 'ro1-c', target: 'ro1-lb', label: '50K RPS', animated: true, trafficStatus: 'congested' },
          { id: 'roe1-2', source: 'ro1-lb', target: 'ro1-app', label: 'Unfiltered', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Flaw of Local In-Memory Counters',
        description:
          'Storing rate counters inside each gateway pod fails with round-robin load balancing: a user with a 10 req/min limit sends 10 requests to EACH of 5 pods (50 total)!',
        metricsBadge: 'Effective Limit: 5× Bypassed | Consistency: Broken',
        nodes: [
          { id: 'ro2-c', type: 'client', label: 'Abusive User', sublabel: '50 req/min', status: 'normal', position: { x: 20, y: 115 } },
          { id: 'ro2-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Round Robin', status: 'normal', position: { x: 200, y: 115 } },
          { id: 'ro2-g1', type: 'api_gateway', label: 'Pod A (10/10)', sublabel: 'Local RAM', status: 'bottleneck', latencyBadge: 'Allows 10', position: { x: 390, y: 40 } },
          { id: 'ro2-g2', type: 'api_gateway', label: 'Pod B (10/10)', sublabel: 'Local RAM', status: 'bottleneck', latencyBadge: 'Allows 10', position: { x: 390, y: 190 } },
        ],
        edges: [
          { id: 'roe2-1', source: 'ro2-c', target: 'ro2-lb', label: '50 req', animated: true, trafficStatus: 'congested' },
          { id: 'roe2-2', source: 'ro2-lb', target: 'ro2-g1', label: 'Blind', animated: true, trafficStatus: 'normal' },
          { id: 'roe2-3', source: 'ro2-lb', target: 'ro2-g2', label: 'Blind', animated: true, trafficStatus: 'normal' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Read-Modify-Write Race Condition',
        description:
          'Moving counters to Redis without atomicity causes lost updates: two pods read count=99 concurrently, both allow the request, and both write back 100.',
        metricsBadge: 'Lost Updates: High | Burst Leak: +35% over limit',
        nodes: [
          { id: 'ro3-g1', type: 'rate_limiter', label: 'Limiter Pod A', sublabel: 'GET -> 99', status: 'bottleneck', latencyBadge: 'Race!', position: { x: 20, y: 40 } },
          { id: 'ro3-g2', type: 'rate_limiter', label: 'Limiter Pod B', sublabel: 'GET -> 99', status: 'bottleneck', latencyBadge: 'Race!', position: { x: 20, y: 190 } },
          { id: 'ro3-r', type: 'cache', label: 'Redis Counter', sublabel: 'Non-Atomic SET', status: 'bottleneck', latencyBadge: 'Writes 100', position: { x: 260, y: 115 } },
        ],
        edges: [
          { id: 'roe3-1', source: 'ro3-g1', target: 'ro3-r', label: 'GET/SET', animated: true, trafficStatus: 'congested' },
          { id: 'roe3-2', source: 'ro3-g2', target: 'ro3-r', label: 'GET/SET', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Fixed-Window Boundary Spike',
        description:
          'Naive fixed windows allow 2× quota at minute edges: 100 requests at 00:59 and 100 more at 01:01 cram 200 requests into a 2-second burst.',
        metricsBadge: 'Window Edge: 2× Quota Spike | Backend: Stressed',
        nodes: [
          { id: 'ro4-c', type: 'client', label: 'Burst Client', sublabel: '00:59 + 01:01', status: 'bottleneck', latencyBadge: '200 req/2s', position: { x: 20, y: 115 } },
          { id: 'ro4-rl', type: 'rate_limiter', label: 'Fixed Window', sublabel: 'Resets @ 01:00', status: 'bottleneck', latencyBadge: 'Boundary Bug', position: { x: 230, y: 115 } },
          { id: 'ro4-app', type: 'app_server', label: 'App Server', sublabel: '2x Load Spike', status: 'bottleneck', latencyBadge: 'Degraded', position: { x: 430, y: 115 } },
        ],
        edges: [
          { id: 'roe4-1', source: 'ro4-c', target: 'ro4-rl', label: '200 req', animated: true, trafficStatus: 'congested' },
          { id: 'roe4-2', source: 'ro4-rl', target: 'ro4-app', label: '2x Leak', animated: true, trafficStatus: 'congested' },
        ],
      },
    ],
    solutionWalkthroughSteps: [
      {
        stepNumber: 1,
        title: 'Edge API Gateway / Rate Limiter Tier',
        description:
          'Terminate and evaluate rate limits right at the API Gateway middleware before any request allocates memory or threads on downstream backend services.',
        metricsBadge: 'Rejected at Edge: HTTP 429 | Backend Protected',
        nodes: [
          { id: 'rs1-c', type: 'client', label: 'API Clients', sublabel: '50K RPS', status: 'normal', position: { x: 15, y: 115 } },
          { id: 'rs1-gw', type: 'api_gateway', label: 'API Gateway', sublabel: 'Returns 429', status: 'healthy', latencyBadge: 'Edge Drop', position: { x: 205, y: 115 } },
          { id: 'rs1-app', type: 'app_server', label: 'Backend APIs', sublabel: 'Clean Traffic', status: 'healthy', position: { x: 405, y: 115 } },
        ],
        edges: [
          { id: 'rse1-1', source: 'rs1-c', target: 'rs1-gw', label: '50K RPS', animated: true, trafficStatus: 'normal' },
          { id: 'rse1-2', source: 'rs1-gw', target: 'rs1-app', label: 'Allowed Only', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Centralized Redis Cluster State',
        description:
          'All API Gateway / Rate Limiter instances share counters in a low-latency Redis Cluster sharded by client key hash, eliminating multi-pod bypasses.',
        metricsBadge: 'Shared State: Global | Sync Overhead: 0.8ms',
        nodes: [
          { id: 'rs2-c', type: 'client', label: 'API Clients', sublabel: '50K RPS', status: 'normal', position: { x: 15, y: 115 } },
          { id: 'rs2-gw', type: 'api_gateway', label: 'API Gateway', sublabel: 'Multi-Pod Fleet', status: 'healthy', position: { x: 195, y: 115 } },
          { id: 'rs2-r', type: 'cache', label: 'Redis Cluster', sublabel: 'Sharded by Key', status: 'healthy', latencyBadge: '< 1ms', position: { x: 385, y: 40 } },
          { id: 'rs2-app', type: 'app_server', label: 'Backend APIs', sublabel: 'Protected', status: 'healthy', position: { x: 385, y: 190 } },
        ],
        edges: [
          { id: 'rse2-1', source: 'rs2-c', target: 'rs2-gw', label: 'HTTPS', animated: true, trafficStatus: 'optimized' },
          { id: 'rse2-2', source: 'rs2-gw', target: 'rs2-r', label: 'Check Limit', animated: true, trafficStatus: 'optimized' },
          { id: 'rse2-3', source: 'rs2-gw', target: 'rs2-app', label: 'Forward', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Atomic Lua Script (Token Bucket / Sliding Window)',
        description:
          'Execute Token Bucket or Sliding Window Counter math inside a single Redis Lua script. Redis runs Lua single-threaded, giving strict atomicity with zero locks and smooth burst control.',
        metricsBadge: 'Atomicity: 100% | Boundary Spike: Eliminated | p99: 1.8ms',
        nodes: [
          { id: 'rs3-gw', type: 'rate_limiter', label: 'Rate Limiter', sublabel: 'Token Bucket', status: 'healthy', latencyBadge: 'EVALSHA', position: { x: 20, y: 115 } },
          { id: 'rs3-r', type: 'cache', label: 'Redis Cluster', sublabel: 'Atomic Lua + TTL', status: 'healthy', latencyBadge: '0 Races', position: { x: 240, y: 40 } },
          { id: 'rs3-app', type: 'app_server', label: 'Backend APIs', sublabel: 'Healthy SLA', status: 'healthy', position: { x: 240, y: 190 } },
        ],
        edges: [
          { id: 'rse3-1', source: 'rs3-gw', target: 'rs3-r', label: 'Lua Atomic', animated: true, trafficStatus: 'optimized' },
          { id: 'rse3-2', source: 'rs3-gw', target: 'rs3-app', label: 'Pass + Headers', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Dynamic Rules + Fail-Open Resilience & Metrics',
        description:
          'Store rate limit policies in SQL DB synced to gateways via cache/workers. Stream rejected 429 events to Kafka for abuse monitoring, and fail-open on Redis timeout.',
        metricsBadge: 'Overhead: 2ms p99 | Availability: 99.99% | Fail-Open Ready',
        nodes: [
          { id: 'rs4-c', type: 'client', label: 'API Clients', sublabel: '50K RPS', status: 'healthy', position: { x: 10, y: 120 } },
          { id: 'rs4-gw', type: 'api_gateway', label: 'Gateway + RL', sublabel: 'Fail-Open + 429', status: 'healthy', latencyBadge: '2ms p99', position: { x: 185, y: 120 } },
          { id: 'rs4-r', type: 'cache', label: 'Redis Cluster', sublabel: 'Lua Token Bucket', status: 'healthy', position: { x: 375, y: 25 } },
          { id: 'rs4-app', type: 'app_server', label: 'Backend APIs', sublabel: 'Normal Load', status: 'healthy', position: { x: 375, y: 125 } },
          { id: 'rs4-db', type: 'sql_db', label: 'Rules DB', sublabel: 'Quota Policies', status: 'healthy', position: { x: 375, y: 225 } },
          { id: 'rs4-mq', type: 'message_queue', label: 'Kafka Telemetry', sublabel: '429 Events', status: 'healthy', position: { x: 555, y: 225 } },
        ],
        edges: [
          { id: 'rse4-1', source: 'rs4-c', target: 'rs4-gw', label: 'HTTPS', animated: true, trafficStatus: 'optimized' },
          { id: 'rse4-2', source: 'rs4-gw', target: 'rs4-r', label: 'Atomic Lua', animated: true, trafficStatus: 'optimized' },
          { id: 'rse4-3', source: 'rs4-gw', target: 'rs4-app', label: 'Allow', animated: true, trafficStatus: 'optimized' },
          { id: 'rse4-4', source: 'rs4-gw', target: 'rs4-db', label: 'Sync Rules', animated: true, trafficStatus: 'normal' },
          { id: 'rse4-5', source: 'rs4-gw', target: 'rs4-mq', label: 'Async 429', animated: true, trafficStatus: 'optimized' },
        ],
      },
    ],
  },
  editorialMarkdown: `# Editorial: Designing a Distributed Rate Limiter

A production rate limiter must balance **accuracy**, **sub-5ms latency overhead**, and **fault tolerance** (never taking down the entire API if the limiter store hiccups).

## 1. Where to Place It?
- **API Gateway Middleware (Best Default):** Enforces quotas uniformly before traffic reaches microservices, returns standard \`HTTP 429\`, and centralizes auth + metrics.
- **Sidecar / Local + Global Hybrid:** Keeps ultra-hot allow/deny checks in local memory, syncing deltas with Redis periodically to shave network latency when extreme scale demands it.

## 2. Algorithm Comparison
| Algorithm | Memory / Key | Burst Handling | Best Use Case |
| --- | --- | --- | --- |
| **Token Bucket** | O(1) (tokens + timestamp) | Allows controlled bursts | Public REST APIs (Stripe/AWS style) |
| **Leaky Bucket** | O(1) queue / timestamp | Strict constant outflow | Protecting fragile downstream writers |
| **Fixed Window Counter** | O(1) counter | 2× spike at window edge | Simple internal budgets |
| **Sliding Window Counter** | O(1) (2 counters) | Smooth approximation | High-scale distributed APIs |
| **Sliding Window Log** | O(N) timestamps | 100% exact | Low-limit strict endpoints (e.g., OTP) |

## 3. Atomic Execution in Redis (Lua Script)
Redis executes Lua scripts atomically on a single thread—preventing race conditions without distributed locks:
\`\`\`lua
local tokens = tonumber(redis.call("HGET", KEYS[1], "tokens")) or capacity
local last_ts = tonumber(redis.call("HGET", KEYS[1], "ts")) or now
local delta = math.max(0, now - last_ts) * refill_rate
tokens = math.min(capacity, tokens + delta)
if tokens < 1 then return 0 end -- Return HTTP 429
redis.call("HSET", KEYS[1], "tokens", tokens - 1, "ts", now)
redis.call("EXPIRE", KEYS[1], ttl_seconds)
return 1
\`\`\`

## 4. Standard Response Headers
\`\`\`http
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1735567890
Retry-After: 18
\`\`\`

## 5. Failure Modes & Resilience
- **Redis Outage:** **Fail-open** for core user traffic (emit alert + fall back to coarse local rate limit) rather than causing a total outage.
- **Hot Keys:** Hash-tag shard keys carefully across Redis Cluster slots so one viral tenant cannot saturate a single Redis shard.
- **Dynamic Rules:** Keep policies in SQL/Config DB and cache locally in gateway memory with Pub/Sub push invalidation.`,
  deterministicRules: [
    {
      id: 'rl-edge-component',
      category: 'component',
      title: 'Dedicated API Gateway or Rate Limiter Layer',
      description: 'Introduce an API Gateway or Rate Limiter component in front of backend App Servers to reject bursts at the edge.',
      weight: 20,
      check: {
        type: 'has_component',
        targetComponents: ['api_gateway', 'rate_limiter'],
        minCount: 1,
      },
      passFeedback: 'Edge throttling component (API Gateway / Rate Limiter) cleanly protects downstream services.',
      failFeedback: 'Add an API Gateway or Rate Limiter node between Clients and App Servers so throttled requests never touch backend compute.',
    },
    {
      id: 'rl-edge-topology',
      category: 'topology',
      title: 'Client -> Gateway/Limiter -> App Server Path',
      description: 'Requests must traverse the Rate Limiter / API Gateway before reaching App Servers.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponents: ['api_gateway', 'rate_limiter'],
        targetComponent: 'app_server',
      },
      passFeedback: 'Allowed requests properly flow from the API Gateway / Rate Limiter downstream to App Servers.',
      failFeedback: 'Connect your API Gateway or Rate Limiter to your App Server fleet so only validated traffic is forwarded.',
    },
    {
      id: 'rl-redis-state',
      category: 'scaling',
      title: 'Centralized Redis Cache Connected to Limiter',
      description: 'Distributed gateways require a shared low-latency Redis Cache for synchronized counters/buckets.',
      weight: 25,
      check: {
        type: 'edge_exists',
        sourceComponents: ['api_gateway', 'rate_limiter'],
        targetComponent: 'cache',
      },
      passFeedback: 'Gateway/Limiter shares atomic rate-limit state through a Redis Cache cluster (<2ms lookup).',
      failFeedback: 'Connect a Redis Cache node to your API Gateway or Rate Limiter so multiple gateway pods share synchronized counters.',
    },
    {
      id: 'rl-algorithm-keyword',
      category: 'data_consistency',
      title: 'Rate-Limiting Algorithm & Atomicity Strategy',
      description: 'Document your algorithm (Token Bucket, Sliding Window, Leaky Bucket) and atomicity approach (Lua script, atomic INCR, TTL).',
      weight: 20,
      check: {
        type: 'node_metadata_keyword',
        keywords: ['token bucket', 'sliding window', 'leaky bucket', 'fixed window', 'lua', 'atomic', 'ttl', 'incr', '429', 'fail-open', 'fail open'],
      },
      passFeedback: 'Node metadata clearly specifies a rate-limiting algorithm, atomicity mechanism, or HTTP 429 / fail-open policy.',
      failFeedback: 'Open the Node Inspector on your Rate Limiter / Redis nodes and specify an algorithm (e.g., Token Bucket, Sliding Window, Lua Atomic Script, TTL, or Fail-Open).',
    },
    {
      id: 'rl-scratchpad-spec',
      category: 'scratchpad',
      title: 'HTTP 429 Headers & Policy Spec in Scratchpad',
      description: 'Include HTTP 429 status, Retry-After/X-RateLimit headers, or algorithm math in the Scratchpad.',
      weight: 10,
      check: {
        type: 'scratchpad_keyword',
        keywords: ['429', 'retry-after', 'x-ratelimit', 'token', 'sliding', 'leaky', 'lua', 'fail-open', 'redis'],
      },
      passFeedback: 'Scratchpad documents concrete throttling headers, algorithm choices, or Redis memory math.',
      failFeedback: 'Document HTTP 429 / Retry-After / X-RateLimit headers or key-memory calculations in the Scratchpad.',
    },
    {
      id: 'rl-rules-or-telemetry',
      category: 'scaling',
      title: 'Rules Store or Async Telemetry Pipeline',
      description: 'Include a DB for dynamic quota policies or a Message Queue for async 429 logging/alerting.',
      weight: 10,
      check: {
        type: 'has_component',
        targetComponents: ['sql_db', 'nosql_db', 'message_queue'],
        minCount: 1,
      },
      passFeedback: 'Rules persistence or async telemetry logging keeps policy updates and observability clean.',
      failFeedback: 'Add a Rules DB (SQL/NoSQL) for configurable rate limits and/or a Message Queue (Kafka) to emit throttled 429 metrics asynchronously.',
    },
    {
      id: 'rl-no-direct-storage',
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to Redis/DB',
      description: 'Clients must never read or mutate Redis rate-limit keys directly.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['cache', 'sql_db', 'nosql_db'],
      },
      passFeedback: 'No direct client-to-store edges detected.',
      failFeedback: 'Critical security flaw: Client connects directly to Redis/DB. Clients must pass through the API Gateway / Rate Limiter.',
    },
  ],
  llmRubricPrompt:
    'Assess edge placement, centralized Redis synchronization, algorithm selection (Token Bucket vs Sliding Window Counter vs Log), atomic Lua execution vs race conditions, HTTP 429 headers, and fail-open behavior.',
};

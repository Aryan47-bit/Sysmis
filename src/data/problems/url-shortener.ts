import type { SystemDesignProblem } from '@/lib/grading/types';

export const urlShortenerProblem: SystemDesignProblem = {
  id: 'prob-url-shortener',
  slug: 'url-shortener',
  order: 1,
  title: 'Design a URL Shortener',
  shortTitle: 'URL Shortener',
  difficulty: 'Easy',
  track: 'foundations',
  category: ['Storage', 'Caching', 'Hashing'],
  acceptanceRate: '74.2%',
  scaleMetrics: {
    dau: '50M DAU',
    readQps: '100K RPS',
    writeQps: '1K RPS',
    latencySla: '< 20ms p99',
    targetScale: '100K RPS',
  },
  summary:
    'Design a high-throughput URL shortening service (like TinyURL or Bitly) capable of converting long URLs into unique short aliases and redirecting users with ultra-low latency at a 100:1 read-to-write ratio.',
  functionalRequirements: [
    'Given a long URL, generate a unique, collision-free short alias (e.g., sysm.is/a8K2z9Q).',
    'When a user visits a short alias, redirect them to the original long URL (HTTP 301 or 302).',
    'Optional: Support custom aliases and configurable link expiration (TTL).',
    'Track basic click counts / analytics asynchronously without slowing down redirects.',
  ],
  nonFunctionalRequirements: [
    'Read-heavy workload (100:1 read-to-write ratio): redirect p99 latency must stay under 20ms.',
    'High availability (99.99% uptime): redirect service must never be a single point of failure.',
    'URL aliases must be short (7 characters using Base62 = 62^7 ≈ 3.5 trillion combinations).',
    'Strong uniqueness guarantee on writes — two different long URLs must never collide onto the same alias.',
  ],
  envelopeHints: [
    {
      title: 'Traffic & QPS Estimation',
      detail: '100M new URLs/month ÷ 2.5M sec ≈ 40 avg writes/s (peak ~1K writes/s). At 100:1 read/write ratio, reads average ~4K/s and peak at 100K RPS.',
    },
    {
      title: 'Storage (5 Years)',
      detail: '100M URLs/mo × 12 mo × 5 yrs = 6B records. At ~500 bytes/record (short code, long URL, timestamps, metadata) ≈ 3 TB total.',
    },
    {
      title: 'Cache Sizing (80/20 Rule)',
      detail: 'Assuming 20% of daily active URLs drive 80% of traffic: ~20M hot mappings × 500 B ≈ 10 GB RAM — fits comfortably on a single replicated Redis cluster.',
    },
  ],
  starterTemplate: {
    nodes: [
      {
        id: 'starter-client',
        type: 'client',
        label: 'Web / Mobile Client',
        sublabel: '100K Read RPS',
        tags: ['HTTPS'],
        notes: 'Users calling shorten POST and redirect GET endpoints.',
        position: { x: 60, y: 210 },
      },
      {
        id: 'starter-lb',
        type: 'load_balancer',
        label: 'Load Balancer',
        sublabel: 'L7 HTTP Router',
        tags: ['Multi-AZ'],
        notes: '',
        position: { x: 300, y: 210 },
      },
      {
        id: 'starter-app',
        type: 'app_server',
        label: 'URL Service API',
        sublabel: 'Stateless Fleet',
        tags: ['Stateless'],
        notes: '',
        position: { x: 540, y: 210 },
      },
    ],
    edges: [
      { id: 'e-c-lb', source: 'starter-client', target: 'starter-lb', label: 'HTTPS' },
      { id: 'e-lb-app', source: 'starter-lb', target: 'starter-app', label: 'HTTP' },
    ],
  },
  visualExplanation: {
    problemOverviewSteps: [
      {
        stepNumber: 1,
        title: 'Naive Single-Server Architecture',
        description:
          'At launch, all shorten and redirect calls hit one application server backed by a single SQL database. Every redirect triggers a disk B-Tree lookup.',
        metricsBadge: 'Load: 500 RPS | p99: 28ms | Status: Healthy',
        nodes: [
          { id: 'o1-client', type: 'client', label: 'Users', sublabel: '500 RPS', status: 'normal', position: { x: 20, y: 120 } },
          { id: 'o1-app', type: 'app_server', label: 'App Server', sublabel: 'Single Node', status: 'normal', position: { x: 220, y: 120 } },
          { id: 'o1-db', type: 'sql_db', label: 'SQL DB', sublabel: 'Disk Reads', status: 'normal', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'oe1-1', source: 'o1-client', target: 'o1-app', label: 'GET /abc', animated: true, trafficStatus: 'normal' },
          { id: 'oe1-2', source: 'o1-app', target: 'o1-db', label: 'SELECT', animated: true, trafficStatus: 'normal' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Viral Link Traffic Spike (100K RPS)',
        description:
          'A single shortened link goes viral on social media. Read traffic explodes 200x, saturating the single app server event loop and connection pool.',
        metricsBadge: 'Load: 100K RPS | p99: 1,850ms | CPU: 99%',
        nodes: [
          { id: 'o2-client', type: 'client', label: 'Viral Traffic', sublabel: '100K Read RPS', status: 'normal', position: { x: 20, y: 120 } },
          { id: 'o2-app', type: 'app_server', label: 'App Server', sublabel: 'Pool Exhausted', status: 'bottleneck', latencyBadge: '99% CPU', position: { x: 220, y: 120 } },
          { id: 'o2-db', type: 'sql_db', label: 'SQL DB', sublabel: 'Connection Full', status: 'bottleneck', latencyBadge: '1.8s p99', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'oe2-1', source: 'o2-client', target: 'o2-app', label: '100K RPS', animated: true, trafficStatus: 'congested' },
          { id: 'oe2-2', source: 'o2-app', target: 'o2-db', label: '100K Queries', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Hash Collision & Retry Storm',
        description:
          'Using truncated MD5/SHA-256 hashes without a coordination mechanism triggers birthday-paradox collisions, causing read-check-retry loops on writes.',
        metricsBadge: 'Collisions: 14% | Write Latency: 640ms',
        nodes: [
          { id: 'o3-client', type: 'client', label: 'Writers', sublabel: 'POST /shorten', status: 'normal', position: { x: 20, y: 120 } },
          { id: 'o3-app', type: 'app_server', label: 'MD5[:7] Hash', sublabel: 'Collision Retry', status: 'bottleneck', latencyBadge: '3x Retries', position: { x: 220, y: 120 } },
          { id: 'o3-db', type: 'sql_db', label: 'SQL DB', sublabel: 'UNIQUE Conflict', status: 'bottleneck', latencyBadge: 'Deadlocks', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'oe3-1', source: 'o3-client', target: 'o3-app', label: 'POST /url', animated: true, trafficStatus: 'normal' },
          { id: 'oe3-2', source: 'o3-app', target: 'o3-db', label: 'INSERT Fail', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Full Outage Without Decoupling',
        description:
          'Synchronous click-analytics writes lock hot rows for the viral URL. Reads stall behind row locks, cascading into HTTP 503 timeouts globally.',
        metricsBadge: 'Availability: 61% | Error Rate: 39% 5xx',
        nodes: [
          { id: 'o4-client', type: 'client', label: 'Global Users', sublabel: 'HTTP 503 Timeout', status: 'bottleneck', latencyBadge: '39% Err', position: { x: 20, y: 120 } },
          { id: 'o4-app', type: 'app_server', label: 'App Server', sublabel: 'Blocked Threads', status: 'bottleneck', latencyBadge: 'OOM Crash', position: { x: 220, y: 120 } },
          { id: 'o4-db', type: 'sql_db', label: 'SQL DB', sublabel: 'Hot Row Lock', status: 'bottleneck', latencyBadge: 'Lock Wait', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'oe4-1', source: 'o4-client', target: 'o4-app', label: 'Timeouts', animated: true, trafficStatus: 'congested' },
          { id: 'oe4-2', source: 'o4-app', target: 'o4-db', label: 'UPDATE clicks', animated: true, trafficStatus: 'congested' },
        ],
      },
    ],
    solutionWalkthroughSteps: [
      {
        stepNumber: 1,
        title: 'Load Balancer + Stateless API Fleet',
        description:
          'Place an L7 Load Balancer in front of horizontally scaled, stateless App Servers. Requests distribute evenly across Availability Zones with zero shared memory.',
        metricsBadge: 'Compute: Scaled | SPOF: Removed | p99: 85ms',
        nodes: [
          { id: 's1-client', type: 'client', label: 'Users', sublabel: '100K RPS', status: 'normal', position: { x: 10, y: 115 } },
          { id: 's1-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'L7 Multi-AZ', status: 'healthy', position: { x: 185, y: 115 } },
          { id: 's1-app', type: 'app_server', label: 'URL API Fleet', sublabel: 'Base62 Encoder', status: 'healthy', position: { x: 365, y: 115 } },
          { id: 's1-db', type: 'sql_db', label: 'Primary DB', sublabel: 'Still Hot!', status: 'bottleneck', latencyBadge: '85ms p99', position: { x: 545, y: 115 } },
        ],
        edges: [
          { id: 'se1-1', source: 's1-client', target: 's1-lb', label: 'HTTPS', animated: true, trafficStatus: 'optimized' },
          { id: 'se1-2', source: 's1-lb', target: 's1-app', label: 'Balanced', animated: true, trafficStatus: 'optimized' },
          { id: 'se1-3', source: 's1-app', target: 's1-db', label: '100K Reads', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Add Redis Read-Through Cache',
        description:
          'Insert a Redis Cluster (LRU eviction + TTL) on the redirect path. Serving the hottest 20% of URLs from RAM absorbs 95%+ of read traffic at sub-millisecond speed.',
        metricsBadge: 'Cache Hit: 95% | Redirect p99: 6ms | DB Load: -95%',
        nodes: [
          { id: 's2-client', type: 'client', label: 'Users', sublabel: '100K RPS', status: 'normal', position: { x: 10, y: 115 } },
          { id: 's2-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'L7 Multi-AZ', status: 'healthy', position: { x: 180, y: 115 } },
          { id: 's2-app', type: 'app_server', label: 'URL API Fleet', sublabel: 'Cache-Aside', status: 'healthy', position: { x: 350, y: 115 } },
          { id: 's2-cache', type: 'cache', label: 'Redis Cluster', sublabel: 'LRU • 10GB RAM', status: 'healthy', latencyBadge: '< 2ms', position: { x: 525, y: 40 } },
          { id: 's2-db', type: 'sql_db', label: 'Primary DB', sublabel: '5K Misses/s', status: 'healthy', position: { x: 525, y: 195 } },
        ],
        edges: [
          { id: 'se2-1', source: 's2-client', target: 's2-lb', label: 'HTTPS', animated: true, trafficStatus: 'optimized' },
          { id: 'se2-2', source: 's2-lb', target: 's2-app', label: 'GET /code', animated: true, trafficStatus: 'optimized' },
          { id: 'se2-3', source: 's2-app', target: 's2-cache', label: '95% Hits', animated: true, trafficStatus: 'optimized' },
          { id: 'se2-4', source: 's2-app', target: 's2-db', label: '5% Miss', animated: true, trafficStatus: 'normal' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Collision-Free Base62 + Sharded Storage',
        description:
          'Generate monotonically unique IDs via a Key Generation Service (KGS) or ZooKeeper range allocator, encode in Base62 (7 chars), and partition DB by short_code hash.',
        metricsBadge: 'Collisions: 0% | Storage: 3 TB Sharded | SLA: Met',
        nodes: [
          { id: 's3-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Multi-AZ', status: 'healthy', position: { x: 10, y: 115 } },
          { id: 's3-app', type: 'app_server', label: 'URL API Fleet', sublabel: 'KGS + Base62', status: 'healthy', latencyBadge: '0 Collisions', position: { x: 190, y: 115 } },
          { id: 's3-cache', type: 'cache', label: 'Redis Cluster', sublabel: 'TTL + LRU', status: 'healthy', latencyBadge: '< 2ms', position: { x: 385, y: 35 } },
          { id: 's3-db', type: 'nosql_db', label: 'Sharded DB', sublabel: 'PK: short_code', status: 'healthy', latencyBadge: 'Replicas', position: { x: 385, y: 195 } },
        ],
        edges: [
          { id: 'se3-1', source: 's3-lb', target: 's3-app', label: 'POST / GET', animated: true, trafficStatus: 'optimized' },
          { id: 'se3-2', source: 's3-app', target: 's3-cache', label: 'Read-Through', animated: true, trafficStatus: 'optimized' },
          { id: 'se3-3', source: 's3-app', target: 's3-db', label: 'Write/Miss', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Async Click Analytics Pipeline',
        description:
          'Emit redirect click events to Kafka without blocking the HTTP 302 response. Background workers batch-aggregate counters every few seconds into analytics storage.',
        metricsBadge: 'p99 Redirect: 5ms | Availability: 99.99% | Production Ready',
        nodes: [
          { id: 's4-client', type: 'client', label: 'Users', sublabel: '100K RPS', status: 'healthy', position: { x: 10, y: 120 } },
          { id: 's4-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'L7 + Rate Limit', status: 'healthy', position: { x: 165, y: 120 } },
          { id: 's4-app', type: 'app_server', label: 'URL API', sublabel: 'Base62 + 302', status: 'healthy', latencyBadge: '5ms p99', position: { x: 325, y: 120 } },
          { id: 's4-cache', type: 'cache', label: 'Redis Cache', sublabel: '95% Hit Rate', status: 'healthy', position: { x: 495, y: 20 } },
          { id: 's4-db', type: 'sql_db', label: 'Sharded DB', sublabel: 'Read Replicas', status: 'healthy', position: { x: 495, y: 120 } },
          { id: 's4-mq', type: 'message_queue', label: 'Kafka', sublabel: 'Click Events', status: 'healthy', position: { x: 495, y: 220 } },
          { id: 's4-worker', type: 'worker', label: 'Stats Worker', sublabel: 'Batch Flush', status: 'healthy', position: { x: 660, y: 220 } },
        ],
        edges: [
          { id: 'se4-1', source: 's4-client', target: 's4-lb', label: 'GET /abc', animated: true, trafficStatus: 'optimized' },
          { id: 'se4-2', source: 's4-lb', target: 's4-app', label: 'Route', animated: true, trafficStatus: 'optimized' },
          { id: 'se4-3', source: 's4-app', target: 's4-cache', label: 'Lookup', animated: true, trafficStatus: 'optimized' },
          { id: 'se4-4', source: 's4-app', target: 's4-db', label: 'Write/Miss', animated: true, trafficStatus: 'normal' },
          { id: 'se4-5', source: 's4-app', target: 's4-mq', label: 'Async Click', animated: true, trafficStatus: 'optimized' },
          { id: 'se4-6', source: 's4-mq', target: 's4-worker', label: 'Batch', animated: true, trafficStatus: 'optimized' },
        ],
      },
    ],
  },
  editorialMarkdown: `# Editorial: Designing a URL Shortener

A URL Shortener looks deceptively simple—it is fundamentally a **distributed key-value store** with an extreme **100:1 read-to-write ratio** and strict **uniqueness guarantees**.

## 1. Capacity Math
| Metric | Estimate | Reasoning |
| --- | --- | --- |
| New URLs / month | 100M | ~40 writes/s avg, ~1,000 writes/s peak |
| Redirects / month | 10B | 100:1 read/write ratio, ~100K RPS peak |
| 5-Year Storage | ~3 TB | 6B URLs × 500 bytes per row |
| Hot Cache Memory | ~10–15 GB | 20% daily active URLs drive 80% reads |

## 2. API Contracts
\`\`\`http
POST /api/v1/urls
Request:  { "longUrl": "https://example.com/very/long/path", "customAlias": "opt", "expiresAt": "2027-01-01" }
Response: 201 Created -> { "shortUrl": "https://sysm.is/a8K2z9Q", "shortCode": "a8K2z9Q" }

GET /:shortCode
Response: 302 Found
Location: https://example.com/very/long/path
\`\`\`

> **301 vs. 302 Trade-off:** \`301 Moved Permanently\` lets browsers cache the redirect locally, slashing server load—but you lose accurate click analytics. Use \`302 Found\` whenever analytics or dynamic link disabling matter.

## 3. Data Model
\`\`\`sql
CREATE TABLE urls (
  short_code  VARCHAR(8) PRIMARY KEY, -- Base62 encoded 64-bit ID
  long_url    TEXT NOT NULL,
  user_id     BIGINT,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMP NULL,
  click_count BIGINT DEFAULT 0
);
CREATE INDEX idx_expires_at ON urls (expires_at) WHERE expires_at IS NOT NULL;
\`\`\`

## 4. Generating Unique Short Codes
1. **Hash + Truncate (MD5/SHA-256[:7]):** Simple, deterministic, but suffers collisions as the dataset grows. Requires DB existence check + retry loop with salt.
2. **Base62 Encoding of Distributed Counter / Snowflake ID (Recommended):** Allocate non-overlapping ID ranges (e.g., 10,000 IDs at a time) per App Server from a coordinator (Redis INCR / ZooKeeper / Ticket Server) and encode to \`[a-zA-Z0-9]\`. Zero collisions, zero DB lookups before write!
3. **Key Generation Service (KGS):** Pre-generate millions of random 7-character keys offline into an unused-keys table so links are non-sequential and unguessable.

## 5. Caching & Scaling Strategy
- **Cache-Aside (Lazy Loading):** On \`GET /:shortCode\`, query Redis first. On miss, fetch from DB replica, populate Redis with a **TTL**, and return \`302\`.
- **Negative Caching:** Cache missing/deleted short codes with a short TTL (e.g., 60s) to prevent cache-penetration DoS attacks.
- **Database Partitioning:** Shard by consistent hash of \`short_code\` across PostgreSQL/DynamoDB partitions—every redirect query hits a single shard with O(1) lookup.`,
  deterministicRules: [
    {
      id: 'url-lb-edge',
      category: 'topology',
      title: 'Load Balancer or API Gateway on Entry Path',
      description: 'Traffic from Client must flow through a Load Balancer or API Gateway to reach App Servers without single-point-of-failure bottlenecks.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponents: ['load_balancer', 'api_gateway'],
      },
      passFeedback: 'Client traffic enters via a Load Balancer / API Gateway, enabling horizontal scaling and Multi-AZ failover.',
      failFeedback: 'Route Client requests through a Load Balancer or API Gateway instead of directly hitting a single compute node.',
    },
    {
      id: 'url-app-path',
      category: 'topology',
      title: 'Reachable Stateless App Server Layer',
      description: 'Client requests must reach an App Server to execute Base62 encoding and redirect logic.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponent: 'app_server',
      },
      passFeedback: 'Client traffic cleanly reaches your stateless App Server layer.',
      failFeedback: 'Connect your Load Balancer / Gateway to an App Server that handles POST shorten and GET redirect logic.',
    },
    {
      id: 'url-redis-cache',
      category: 'scaling',
      title: 'In-Memory Cache on Read Path (100:1 Ratio)',
      description: 'A Redis Cache connected from App Servers is essential to keep p99 redirect latency under 20ms at 100K RPS.',
      weight: 20,
      check: {
        type: 'edge_exists',
        sourceComponent: 'app_server',
        targetComponent: 'cache',
      },
      passFeedback: 'Redis Cache sits on the read path from App Server, absorbing 90–95% of redirect lookups in memory.',
      failFeedback: 'Add a Redis Cache node connected from your App Server to serve hot redirects in <2ms without slamming the database.',
    },
    {
      id: 'url-persistent-db',
      category: 'component',
      title: 'Persistent Storage (SQL or NoSQL DB)',
      description: 'URL mappings require durable persistent storage connected from the App Server layer.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'app_server',
        targetComponents: ['sql_db', 'nosql_db'],
      },
      passFeedback: 'App Server persists and reads canonical short_code → long_url mappings from durable storage.',
      failFeedback: 'Connect a SQL DB or NoSQL DB to your App Server for durable storage of URL mappings.',
    },
    {
      id: 'url-encoding-metadata',
      category: 'data_consistency',
      title: 'ID Generation / Encoding & Cache Policy Keywords',
      description: 'Annotate nodes with labels, tags, or notes describing Base62/hash/KGS encoding or TTL/LRU caching.',
      weight: 15,
      check: {
        type: 'node_metadata_keyword',
        keywords: ['base62', 'base-62', 'kgs', 'hash', 'md5', 'snowflake', 'ttl', 'lru', 'cache-aside', 'read replica', 'shard'],
      },
      passFeedback: 'Node metadata clearly specifies encoding/uniqueness or cache eviction strategies (e.g., Base62, TTL, LRU, or Sharded).',
      failFeedback: 'Click your App Server, Cache, or DB nodes and document key design choices (e.g., Base62, KGS, TTL Cache, LRU Eviction, Sharded).',
    },
    {
      id: 'url-scratchpad-api',
      category: 'scratchpad',
      title: 'API & Schema Contracts in Scratchpad',
      description: 'Document HTTP endpoints (POST/GET) and redirect status codes (301/302) or short_code schema in the Scratchpad.',
      weight: 10,
      check: {
        type: 'scratchpad_keyword',
        keywords: ['post', 'get', '301', '302', 'short_code', 'shortcode', 'long_url', 'base62', 'qps'],
      },
      passFeedback: 'Scratchpad documents concrete API endpoints / redirect semantics / schema concepts.',
      failFeedback: 'Use the bottom Scratchpad to outline POST/GET API contracts, 301 vs 302 choice, or the urls table schema (short_code, long_url).',
    },
    {
      id: 'url-async-analytics',
      category: 'scaling',
      title: 'Decoupled Analytics Queue (Bonus Scalability)',
      description: 'Using a Message Queue decouples click-tracking writes from hot redirect latency.',
      weight: 10,
      check: {
        type: 'has_component',
        targetComponents: ['message_queue', 'worker'],
        minCount: 1,
      },
      passFeedback: 'Async Message Queue / Worker keeps click analytics off the critical redirect path.',
      failFeedback: 'Consider adding a Message Queue (Kafka) + Worker to process click analytics asynchronously so redirects stay fast.',
    },
    {
      id: 'url-no-direct-db',
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to Database',
      description: 'Clients must never query SQL/NoSQL/Cache directly—violates security, pooling, and rate-limiting boundaries.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['sql_db', 'nosql_db', 'cache'],
      },
      passFeedback: 'No direct client-to-storage connections detected.',
      failFeedback: 'Critical security & scaling violation: Client connects directly to a database or cache. Route all calls through an API/App Server.',
    },
  ],
  llmRubricPrompt:
    'Evaluate the URL Shortener architecture for 100:1 read/write optimization, collision-free short code generation (Base62 + counter/KGS vs hashing), 301 vs 302 trade-offs, cache-aside with TTL/LRU, negative caching, and shard key selection.',
};

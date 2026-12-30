import type { SystemDesignProblem } from '@/lib/grading/types';

export const newsFeedProblem: SystemDesignProblem = {
  id: 'prob-news-feed',
  slug: 'news-feed',
  order: 3,
  title: 'Design a Social Media News Feed',
  shortTitle: 'News Feed',
  difficulty: 'Medium',
  track: 'realtime-scale',
  category: ['Fan-Out', 'Caching', 'Async Queues'],
  acceptanceRate: '51.4%',
  scaleMetrics: {
    dau: '300M DAU',
    readQps: '120K RPS',
    writeQps: '10K Posts/s',
    latencySla: '< 200ms p99',
    targetScale: '300M DAU',
  },
  summary:
    'Design a scalable social media timeline service (like X/Twitter or Instagram) that generates personalized home feeds quickly while handling both average users and celebrity accounts with 50M+ followers.',
  functionalRequirements: [
    'Users can publish posts (text + optional image/video media stored off-DB).',
    'Users can follow / unfollow other accounts.',
    'Users can load a reverse-chronological (or ranked) paginated home feed of accounts they follow.',
    'Support massive celebrity accounts (50M+ followers) without stalling feed publishing.',
  ],
  nonFunctionalRequirements: [
    'Feed read latency p99 < 200ms globally.',
    'High availability with eventual consistency (a new post appearing in followers’ feeds within 1–5s is acceptable).',
    'Cursor-based pagination to avoid duplicate or skipped posts when new items arrive.',
    'Protect memory from caching inactive users’ feeds indefinitely.',
  ],
  envelopeHints: [
    {
      title: 'Feed Read & Write Traffic',
      detail: '300M DAU × 30 feed loads/day ÷ 86,400s ≈ 104K avg reads/s (~120K+ peak). At ~3 posts/user/day ≈ 10K posts/s peak writes.',
    },
    {
      title: 'Fan-Out Amplification',
      detail: 'Normal user (300 followers): 1 post = 300 cache pushes. Celebrity (50M followers): 1 post = 50,000,000 cache pushes — takes minutes and causes severe thundering lag!',
    },
    {
      title: 'Feed Cache Memory',
      detail: 'Keep only post IDs (8 bytes each) + cursor metadata for the latest 500 posts of active users: 300M × 500 × 8 B ≈ 1.2 TB sharded across Redis Cluster (hydrated from post store/cache).',
    },
  ],
  starterTemplate: {
    nodes: [
      {
        id: 'nf-client',
        type: 'client',
        label: 'Mobile / Web App',
        sublabel: '300M DAU',
        tags: ['HTTPS'],
        notes: 'Fetches paginated feed & creates posts.',
        position: { x: 50, y: 210 },
      },
      {
        id: 'nf-lb',
        type: 'load_balancer',
        label: 'Load Balancer',
        sublabel: 'L7 Multi-AZ',
        tags: ['Multi-AZ'],
        notes: '',
        position: { x: 270, y: 210 },
      },
      {
        id: 'nf-app',
        type: 'app_server',
        label: 'Feed & Post API',
        sublabel: 'Stateless Cluster',
        tags: ['Stateless'],
        notes: '',
        position: { x: 500, y: 210 },
      },
    ],
    edges: [
      { id: 'nf-e1', source: 'nf-client', target: 'nf-lb', label: 'HTTPS' },
      { id: 'nf-e2', source: 'nf-lb', target: 'nf-app', label: 'REST' },
    ],
  },
  visualExplanation: {
    problemOverviewSteps: [
      {
        stepNumber: 1,
        title: 'Fan-Out-on-Read SQL JOIN Bottleneck',
        description:
          'When a user opens their feed, joining FOLLOWS × POSTS × ORDER BY created_at scans millions of rows on every single page load.',
        metricsBadge: 'Read p99: 2,400ms | DB IOPS: 100% Saturated',
        nodes: [
          { id: 'no1-c', type: 'client', label: 'Readers', sublabel: '120K RPS', status: 'normal', position: { x: 20, y: 120 } },
          { id: 'no1-app', type: 'app_server', label: 'Feed API', sublabel: 'Pull on Read', status: 'normal', position: { x: 215, y: 120 } },
          { id: 'no1-db', type: 'sql_db', label: 'Posts + Graph DB', sublabel: 'Heavy JOIN + SORT', status: 'bottleneck', latencyBadge: '2.4s p99', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'noe1-1', source: 'no1-c', target: 'no1-app', label: 'GET /feed', animated: true, trafficStatus: 'normal' },
          { id: 'noe1-2', source: 'no1-app', target: 'no1-db', label: 'JOIN 500 follows', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Naive Synchronous Fan-Out-on-Write',
        description:
          'Trying to fix slow reads by synchronously pushing each new post to all follower timelines inside the HTTP POST handler makes writes hang.',
        metricsBadge: 'Write p99: 8,500ms | Timeout Failures',
        nodes: [
          { id: 'no2-c', type: 'client', label: 'Author', sublabel: 'POST /posts', status: 'normal', position: { x: 20, y: 120 } },
          { id: 'no2-app', type: 'app_server', label: 'Post Service', sublabel: 'Blocking Loop', status: 'bottleneck', latencyBadge: 'Timeout!', position: { x: 220, y: 120 } },
          { id: 'no2-cache', type: 'cache', label: 'Feed Cache', sublabel: 'Massive Write Storm', status: 'bottleneck', latencyBadge: '8.5s Lag', position: { x: 425, y: 120 } },
        ],
        edges: [
          { id: 'noe2-1', source: 'no2-c', target: 'no2-app', label: '1 Post', animated: true, trafficStatus: 'normal' },
          { id: 'noe2-2', source: 'no2-app', target: 'no2-cache', label: 'Sync Write Loop', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 3,
        title: 'The Celebrity Hot-Shard Problem',
        description:
          'A celebrity with 50M followers posts once. Even async workers spend minutes hammering Redis with 50M writes, creating extreme replication lag and stale feeds.',
        metricsBadge: 'Amplification: 50,000,000× | Queue Lag: 12 mins',
        nodes: [
          { id: 'no3-cel', type: 'client', label: 'Celebrity', sublabel: '50M Followers', status: 'bottleneck', latencyBadge: '1 Post', position: { x: 15, y: 115 } },
          { id: 'no3-mq', type: 'message_queue', label: 'Fan-Out Queue', sublabel: '50M Jobs Backed Up', status: 'bottleneck', latencyBadge: '12m Lag', position: { x: 215, y: 115 } },
          { id: 'no3-cache', type: 'cache', label: 'Redis Timelines', sublabel: '50M LPUSH Storm', status: 'bottleneck', latencyBadge: 'CPU 99%', position: { x: 425, y: 115 } },
        ],
        edges: [
          { id: 'noe3-1', source: 'no3-cel', target: 'no3-mq', label: '1 Event', animated: true, trafficStatus: 'normal' },
          { id: 'noe3-2', source: 'no3-mq', target: 'no3-cache', label: '50M Writes!', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Media Blobs Bloating Databases',
        description:
          'Storing photos and videos directly inside database rows explodes replication bandwidth and cache RAM consumption during timeline hydration.',
        metricsBadge: 'Row Size: 4 MB | Replication Lag: 45s',
        nodes: [
          { id: 'no4-app', type: 'app_server', label: 'Feed Hydration', sublabel: 'Fetching Blobs', status: 'bottleneck', latencyBadge: 'Slow Net', position: { x: 20, y: 120 } },
          { id: 'no4-db', type: 'sql_db', label: 'Posts DB', sublabel: 'Multi-MB BLOBs', status: 'bottleneck', latencyBadge: '45s Lag', position: { x: 245, y: 120 } },
        ],
        edges: [
          { id: 'noe4-1', source: 'no4-app', target: 'no4-db', label: '20 × 4MB Media', animated: true, trafficStatus: 'congested' },
        ],
      },
    ],
    solutionWalkthroughSteps: [
      {
        stepNumber: 1,
        title: 'Decouple Post Publish via Kafka + Workers',
        description:
          'Write the canonical post once to persistent DB and emit a post_created event to Kafka. Return HTTP 201 immediately while background workers handle fan-out.',
        metricsBadge: 'Write p99: 45ms | Async Decoupled',
        nodes: [
          { id: 'ns1-c', type: 'client', label: 'Author', sublabel: 'POST /posts', status: 'normal', position: { x: 10, y: 115 } },
          { id: 'ns1-app', type: 'app_server', label: 'Post Service', sublabel: 'Write + Emit', status: 'healthy', latencyBadge: '45ms p99', position: { x: 185, y: 115 } },
          { id: 'ns1-db', type: 'nosql_db', label: 'Posts + Graph', sublabel: 'Sharded Store', status: 'healthy', position: { x: 375, y: 40 } },
          { id: 'ns1-mq', type: 'message_queue', label: 'Kafka Topic', sublabel: 'post_created', status: 'healthy', position: { x: 375, y: 190 } },
          { id: 'ns1-w', type: 'worker', label: 'Fan-Out Worker', sublabel: 'Consumer Group', status: 'healthy', position: { x: 560, y: 190 } },
        ],
        edges: [
          { id: 'nse1-1', source: 'ns1-c', target: 'ns1-app', label: 'POST', animated: true, trafficStatus: 'optimized' },
          { id: 'nse1-2', source: 'ns1-app', target: 'ns1-db', label: 'Persist', animated: true, trafficStatus: 'optimized' },
          { id: 'nse1-3', source: 'ns1-app', target: 'ns1-mq', label: 'Publish Event', animated: true, trafficStatus: 'optimized' },
          { id: 'nse1-4', source: 'ns1-mq', target: 'ns1-w', label: 'Consume', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Precomputed Redis Feed Caches (Post IDs Only)',
        description:
          'Workers push lightweight 8-byte post_ids into each active follower’s sorted Redis timeline list (capped at latest 500 items). Feed reads skip SQL joins entirely!',
        metricsBadge: 'Read p99: 18ms | Memory: Optimized (IDs Only)',
        nodes: [
          { id: 'ns2-w', type: 'worker', label: 'Fan-Out Worker', sublabel: 'Push post_id', status: 'healthy', position: { x: 15, y: 40 } },
          { id: 'ns2-cache', type: 'cache', label: 'Redis Timelines', sublabel: 'ZSET of post_ids', status: 'healthy', latencyBadge: '< 5ms', position: { x: 240, y: 115 } },
          { id: 'ns2-app', type: 'app_server', label: 'Feed Reader', sublabel: 'Hydrate Posts', status: 'healthy', latencyBadge: '18ms p99', position: { x: 15, y: 190 } },
          { id: 'ns2-db', type: 'nosql_db', label: 'Post Cache/DB', sublabel: 'Hydrate JSON', status: 'healthy', position: { x: 465, y: 115 } },
        ],
        edges: [
          { id: 'nse2-1', source: 'ns2-w', target: 'ns2-cache', label: 'LPUSH IDs', animated: true, trafficStatus: 'optimized' },
          { id: 'nse2-2', source: 'ns2-app', target: 'ns2-cache', label: 'GET Top 20', animated: true, trafficStatus: 'optimized' },
          { id: 'nse2-3', source: 'ns2-cache', target: 'ns2-db', label: 'Hydrate', animated: true, trafficStatus: 'normal' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Hybrid Fan-Out (Push Normal / Pull Celebrities)',
        description:
          'Normal accounts fan-out-on-write into follower caches. Celebrity accounts (>100K followers) are skipped during write and merged dynamically on read from their outbox cache!',
        metricsBadge: 'Celebrity Lag: 0ms | Fan-Out Storm: Eliminated',
        nodes: [
          { id: 'ns3-w', type: 'worker', label: 'Hybrid Worker', sublabel: 'Skip Celebrities', status: 'healthy', latencyBadge: 'Normal Push', position: { x: 15, y: 40 } },
          { id: 'ns3-app', type: 'app_server', label: 'Feed Merger', sublabel: 'Cursor Merge', status: 'healthy', latencyBadge: 'Pull Celeb', position: { x: 15, y: 195 } },
          { id: 'ns3-inbox', type: 'cache', label: 'Inbox Cache', sublabel: 'Regular Users', status: 'healthy', position: { x: 255, y: 40 } },
          { id: 'ns3-outbox', type: 'cache', label: 'Celeb Outbox', sublabel: 'Hot Accounts', status: 'healthy', position: { x: 255, y: 195 } },
        ],
        edges: [
          { id: 'nse3-1', source: 'ns3-w', target: 'ns3-inbox', label: 'Push', animated: true, trafficStatus: 'optimized' },
          { id: 'nse3-2', source: 'ns3-app', target: 'ns3-inbox', label: 'Read Inbox', animated: true, trafficStatus: 'optimized' },
          { id: 'nse3-3', source: 'ns3-app', target: 'ns3-outbox', label: 'Merge Celebs', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Object Storage + CDN for Media Offload',
        description:
          'Store all images and videos in S3 Object Storage served globally via CDN edge PoPs. Timelines carry only lightweight CDN URLs for fast mobile scrolling.',
        metricsBadge: 'Feed p99: 65ms | Media TTFB: 25ms | Production Ready',
        nodes: [
          { id: 'ns4-c', type: 'client', label: 'Clients', sublabel: '300M DAU', status: 'healthy', position: { x: 5, y: 120 } },
          { id: 'ns4-cdn', type: 'cdn', label: 'Edge CDN', sublabel: 'Images/Video', status: 'healthy', position: { x: 165, y: 20 } },
          { id: 'ns4-obj', type: 'object_storage', label: 'S3 Storage', sublabel: 'Media Blobs', status: 'healthy', position: { x: 345, y: 20 } },
          { id: 'ns4-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'L7 Multi-AZ', status: 'healthy', position: { x: 165, y: 160 } },
          { id: 'ns4-app', type: 'app_server', label: 'Feed API', sublabel: 'Hybrid Merge', status: 'healthy', latencyBadge: '65ms p99', position: { x: 345, y: 160 } },
          { id: 'ns4-cache', type: 'cache', label: 'Redis Cluster', sublabel: 'Inbox + Outbox', status: 'healthy', position: { x: 525, y: 65 } },
          { id: 'ns4-db', type: 'nosql_db', label: 'Posts / Graph', sublabel: 'Sharded', status: 'healthy', position: { x: 525, y: 165 } },
          { id: 'ns4-mq', type: 'message_queue', label: 'Kafka + Workers', sublabel: 'Async Fan-Out', status: 'healthy', position: { x: 525, y: 255 } },
        ],
        edges: [
          { id: 'nse4-1', source: 'ns4-c', target: 'ns4-cdn', label: 'Media', animated: true, trafficStatus: 'optimized' },
          { id: 'nse4-2', source: 'ns4-cdn', target: 'ns4-obj', label: 'Origin', animated: true, trafficStatus: 'normal' },
          { id: 'nse4-3', source: 'ns4-c', target: 'ns4-lb', label: 'API', animated: true, trafficStatus: 'optimized' },
          { id: 'nse4-4', source: 'ns4-lb', target: 'ns4-app', label: 'Route', animated: true, trafficStatus: 'optimized' },
          { id: 'nse4-5', source: 'ns4-app', target: 'ns4-cache', label: 'Hybrid Read', animated: true, trafficStatus: 'optimized' },
          { id: 'nse4-6', source: 'ns4-app', target: 'ns4-db', label: 'Hydrate', animated: true, trafficStatus: 'normal' },
          { id: 'nse4-7', source: 'ns4-app', target: 'ns4-mq', label: 'Fan-Out', animated: true, trafficStatus: 'optimized' },
        ],
      },
    ],
  },
  editorialMarkdown: `# Editorial: Designing a Social Media News Feed

The core challenge of a social timeline is **asymmetric fan-out**: reading a feed must be blazingly fast, yet publishing from an account with 50M followers cannot block writes or overwhelm cache shards.

## 1. The Hybrid Fan-Out Architecture (Industry Standard)
- **Fan-Out on Write (Push):** Used for regular users (e.g., < 100K followers). On publish, Kafka workers push \`post_id\` into each **active** follower's Redis inbox list. Reads are a single O(1) slice!
- **Fan-Out on Read (Pull):** Used for celebrities / high-fan-out accounts. Write only to the celebrity's outbox. On feed read, merge the user's precomputed inbox with the top posts from any celebrities they follow via a k-way heap merge.

## 2. API Contracts
\`\`\`http
POST /api/v1/posts
Request:  { "content": "Hello Sysmis!", "mediaIds": ["m_123"] }
Response: 201 Created -> { "postId": "p_98765", "createdAt": "..." }

GET /api/v1/feed?limit=20&cursor=eyJ0cyI6MTczNTU2Nzg5MCwicG9zdElkIjoicF8xIn0=
Response: 200 OK -> { "items": [...], "nextCursor": "..." }
\`\`\`

> **Why Cursor Pagination?** Offset pagination (\`OFFSET 20\`) duplicates or skips posts whenever new items are prepended while scrolling. Always paginate with an opaque \`(timestamp, post_id)\` cursor.

## 3. Data Model
\`\`\`text
posts(post_id PK [Snowflake], author_id [Shard/Index], body, media_urls[], created_at)
follows(follower_id PK, followee_id SK, created_at)
reverse_follows(followee_id PK, follower_id SK) -- Used by Fan-Out Worker
Redis ZSET timeline:{user_id} -> score: timestamp, member: post_id (capped at 500)
\`\`\`

## 4. Key Memory & Media Optimizations
- Store **only IDs** inside feed caches; hydrate post bodies & author profiles from a dedicated Post/User cache on read (automatically picks up edits/deletions!).
- Skip fan-out for inactive users who haven't opened the app in 30+ days; rebuild their feed on login.
- Serve all images/videos from **S3 Object Storage + CDN** via pre-signed upload URLs.`,
  deterministicRules: [
    {
      id: 'nf-lb-app',
      category: 'topology',
      title: 'Load-Balanced Feed & Post API Layer',
      description: 'Clients must reach stateless App Servers through a Load Balancer or API Gateway.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponents: ['load_balancer', 'api_gateway'],
      },
      passFeedback: 'Inbound traffic distributes through a Load Balancer / API Gateway layer.',
      failFeedback: 'Route Client traffic through a Load Balancer or API Gateway before App Servers.',
    },
    {
      id: 'nf-mq',
      category: 'scaling',
      title: 'Message Queue for Async Fan-Out',
      description: 'Post publishing must enqueue fan-out jobs onto a Message Queue (e.g., Kafka) so POST latency stays fast.',
      weight: 20,
      check: {
        type: 'has_component',
        targetComponent: 'message_queue',
        minCount: 1,
      },
      passFeedback: 'Message Queue cleanly decouples post writes from expensive follower fan-out.',
      failFeedback: 'Add a Message Queue (Kafka/RabbitMQ) to decouple post publishing from timeline fan-out.',
    },
    {
      id: 'nf-worker',
      category: 'scaling',
      title: 'Background Fan-Out Worker Service',
      description: 'Workers consume fan-out events from the queue and populate follower feed caches.',
      weight: 15,
      check: {
        type: 'has_component',
        targetComponent: 'worker',
        minCount: 1,
      },
      passFeedback: 'Worker service consumes queued events to asynchronously populate follower timelines.',
      failFeedback: 'Add a Worker service consuming from your Message Queue to perform async fan-out.',
    },
    {
      id: 'nf-cache',
      category: 'scaling',
      title: 'Precomputed Feed Cache (Redis)',
      description: 'Store precomputed per-user timeline post IDs in Redis Cache for sub-200ms reads.',
      weight: 15,
      check: {
        type: 'has_component',
        targetComponent: 'cache',
        minCount: 1,
      },
      passFeedback: 'Redis Cache stores precomputed timeline IDs, avoiding slow SQL JOINs on read.',
      failFeedback: 'Add a Redis Cache node to store precomputed follower feeds (post IDs / ZSET timelines).',
    },
    {
      id: 'nf-storage',
      category: 'component',
      title: 'Durable Post & Social Graph Database',
      description: 'Posts and follow relationships require durable SQL or NoSQL storage reachable from App Servers.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'app_server',
        targetComponents: ['sql_db', 'nosql_db'],
      },
      passFeedback: 'Durable database stores canonical posts and follow graph edges.',
      failFeedback: 'Connect a NoSQL DB or SQL DB to your App Server for durable posts and follower graph storage.',
    },
    {
      id: 'nf-media-offload',
      category: 'component',
      title: 'Object Storage / CDN for Media',
      description: 'Offload images and videos to Object Storage (S3) and/or a CDN so DB rows stay lightweight.',
      weight: 5,
      check: {
        type: 'has_component',
        targetComponents: ['object_storage', 'cdn'],
        minCount: 1,
      },
      passFeedback: 'Media assets are cleanly offloaded to Object Storage / CDN.',
      failFeedback: 'Add Object Storage (S3) and/or a CDN so images and videos are not stored inside your database.',
    },
    {
      id: 'nf-hybrid-keyword',
      category: 'data_consistency',
      title: 'Hybrid Fan-Out / Celebrity / Pagination Concepts',
      description: 'Document fan-out (push vs pull / hybrid celebrity handling) or cursor pagination in node notes or tags.',
      weight: 10,
      check: {
        type: 'node_metadata_keyword',
        keywords: ['fan-out', 'fanout', 'hybrid', 'celebrity', 'push', 'pull', 'cursor', 'pagination', 'zset', 'shard', 'post_id'],
      },
      passFeedback: 'Node annotations cover key timeline patterns like hybrid fan-out, celebrity handling, or cursor pagination.',
      failFeedback: 'Annotate your Worker/Cache/API nodes with notes mentioning hybrid fan-out, celebrity pull merge, or ZSET post_ids.',
    },
    {
      id: 'nf-scratchpad',
      category: 'scratchpad',
      title: 'Feed API Cursor & Schema in Scratchpad',
      description: 'Capture cursor pagination, post schema, or fan-out trade-offs in the Scratchpad.',
      weight: 5,
      check: {
        type: 'scratchpad_keyword',
        keywords: ['cursor', 'pagination', 'fan-out', 'fanout', 'celebrity', 'hybrid', 'follow', 'post_id', 'feed'],
      },
      passFeedback: 'Scratchpad documents feed pagination, fan-out math, or schema details.',
      failFeedback: 'In the Scratchpad, outline the /feed cursor API, follows/posts schema, or hybrid fan-out strategy.',
    },
    {
      id: 'nf-no-direct-db',
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to Database/Cache',
      description: 'Clients must never talk directly to databases or timeline caches.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['sql_db', 'nosql_db', 'cache'],
      },
      passFeedback: 'No direct client-to-storage connections detected.',
      failFeedback: 'Remove direct edges from Client to database/cache nodes; route through App Servers.',
    },
  ],
  llmRubricPrompt:
    'Evaluate the News Feed architecture for hybrid fan-out (push for normal users, pull for celebrities), Kafka + worker decoupling, Redis timeline caching (storing IDs only), cursor pagination, and S3/CDN media offload.',
};

import type { SystemDesignProblem } from '@/lib/grading/types';

export const chatSystemProblem: SystemDesignProblem = {
  id: 'prob-chat-system',
  slug: 'chat-system',
  order: 4,
  title: 'Design a Real-Time Chat System',
  shortTitle: 'Real-Time Chat',
  difficulty: 'Medium',
  track: 'realtime-scale',
  category: ['Real-Time', 'WebSockets', 'Messaging'],
  acceptanceRate: '49.8%',
  scaleMetrics: {
    dau: '500M DAU',
    readQps: '500K Msg/s',
    writeQps: '500K Msg/s',
    latencySla: '< 100ms delivery',
    targetScale: '500M DAU',
  },
  summary:
    'Design a 1-on-1 and small-group real-time messaging platform (like WhatsApp or Discord) supporting persistent connections, strict per-chat message ordering, online presence indicators, and offline message delivery.',
  functionalRequirements: [
    'Real-time 1-on-1 messaging and small group chats (up to 500 members) with <100ms delivery.',
    'Persistent message history synced across multiple devices with guaranteed ordering within a conversation.',
    'Online/offline presence indicators and last-seen timestamps via heartbeats.',
    'Offline delivery & push notifications when a recipient is disconnected.',
  ],
  nonFunctionalRequirements: [
    'Maintain tens of millions of concurrent stateful bidirectional connections.',
    'Message durability: zero lost messages once acknowledged ("sent" tick).',
    'Low delivery latency and automatic reconnection with exponential backoff.',
    'End-to-end idempotency via client-generated message IDs to prevent duplicate messages on retry.',
  ],
  envelopeHints: [
    {
      title: 'Concurrent Connections',
      detail: '500M DAU with ~20M peak concurrent users. If one tuned WebSocket server holds ~50K open TCP sockets (~10–20 GB RAM), you need ~400 stateful WS servers horizontally scaled.',
    },
    {
      title: 'Message Volume & Storage',
      detail: '500M DAU × 40 msgs/day = 20B msgs/day ≈ 230K avg/s (~500K peak/s). At 200 bytes/msg ≈ 4 TB/day (~1.4 PB/year) — classic fit for partitioned wide-column NoSQL (Cassandra / ScyllaDB).',
    },
    {
      title: 'Presence Heartbeat Bandwidth',
      detail: 'Don’t broadcast every 5s heartbeat to every friend! Use Redis TTL keys (e.g., 30s expiry) and fan out presence updates lazily or only to active chat partners.',
    },
  ],
  starterTemplate: {
    nodes: [
      {
        id: 'ch-client',
        type: 'client',
        label: 'Chat Clients',
        sublabel: '20M Concurrent',
        tags: ['WebSocket Client'],
        notes: 'Sender & Receiver mobile/desktop apps.',
        position: { x: 50, y: 210 },
      },
      {
        id: 'ch-lb',
        type: 'load_balancer',
        label: 'Load Balancer',
        sublabel: 'L4/L7 Sticky',
        tags: ['Sticky Sessions'],
        notes: '',
        position: { x: 280, y: 210 },
      },
    ],
    edges: [
      { id: 'ch-e1', source: 'ch-client', target: 'ch-lb', label: 'TCP/WSS' },
    ],
  },
  visualExplanation: {
    problemOverviewSteps: [
      {
        stepNumber: 1,
        title: 'HTTP Short-Polling Overhead',
        description:
          'Polling GET /messages every second from 20M active clients generates 20 MILLION empty requests/second—destroying servers, batteries, and mobile networks.',
        metricsBadge: 'Empty Requests: 99% | Load: 20M RPS | Latency: ~1,000ms',
        nodes: [
          { id: 'co1-c', type: 'client', label: '20M Clients', sublabel: 'Poll Every 1s', status: 'bottleneck', latencyBadge: 'Battery Drain', position: { x: 20, y: 120 } },
          { id: 'co1-app', type: 'app_server', label: 'REST Servers', sublabel: '99% Empty 204s', status: 'bottleneck', latencyBadge: '20M RPS!', position: { x: 225, y: 120 } },
          { id: 'co1-db', type: 'sql_db', label: 'Chat SQL DB', sublabel: 'Endless Scans', status: 'bottleneck', latencyBadge: 'Collapsed', position: { x: 430, y: 120 } },
        ],
        edges: [
          { id: 'coe1-1', source: 'co1-c', target: 'co1-app', label: 'Poll 1s', animated: true, trafficStatus: 'congested' },
          { id: 'coe1-2', source: 'co1-app', target: 'co1-db', label: 'SELECT NEW', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Cross-Server Routing Blindspot',
        description:
          'Alice is connected via WebSocket to Server A, while Bob is connected to Server B. Server A has zero idea where Bob’s TCP socket lives!',
        metricsBadge: 'Delivery Failure: Cross-Node Disconnect',
        nodes: [
          { id: 'co2-a', type: 'client', label: 'Alice', sublabel: 'Send "Hi Bob"', status: 'normal', position: { x: 15, y: 40 } },
          { id: 'co2-ws1', type: 'websocket_server', label: 'WS Server A', sublabel: 'Has Alice only', status: 'bottleneck', latencyBadge: 'No Route!', position: { x: 205, y: 40 } },
          { id: 'co2-ws2', type: 'websocket_server', label: 'WS Server B', sublabel: 'Has Bob', status: 'normal', position: { x: 205, y: 190 } },
          { id: 'co2-b', type: 'client', label: 'Bob', sublabel: 'Never Receives', status: 'bottleneck', latencyBadge: 'Dropped', position: { x: 405, y: 190 } },
        ],
        edges: [
          { id: 'coe2-1', source: 'co2-a', target: 'co2-ws1', label: 'WSS', animated: true, trafficStatus: 'normal' },
          { id: 'coe2-2', source: 'co2-ws1', target: 'co2-ws2', label: 'Where is Bob?', animated: true, trafficStatus: 'congested' },
          { id: 'coe2-3', source: 'co2-ws2', target: 'co2-b', label: 'Stalled', animated: false, trafficStatus: 'normal' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Lost Messages When Recipient Is Offline',
        description:
          'Forwarding directly socket-to-socket drops messages permanently whenever Bob enters a subway tunnel or restarts his phone.',
        metricsBadge: 'Durability: Lost | Retry: Broken',
        nodes: [
          { id: 'co3-ws1', type: 'websocket_server', label: 'WS Gateway', sublabel: 'Fire & Forget', status: 'bottleneck', latencyBadge: 'No Queue', position: { x: 20, y: 115 } },
          { id: 'co3-b', type: 'client', label: 'Bob (Offline)', sublabel: 'Socket Closed', status: 'bottleneck', latencyBadge: 'Msg Lost!', position: { x: 255, y: 115 } },
        ],
        edges: [
          { id: 'coe3-1', source: 'co3-ws1', target: 'co3-b', label: 'TCP RST', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Presence Heartbeat Fan-Out Storm',
        description:
          'Every user with 500 friends pinging "I am online!" every 5 seconds triggers 500× write amplification across the presence cluster.',
        metricsBadge: 'Presence Traffic: 2B Events/sec | Outage Risk',
        nodes: [
          { id: 'co4-c', type: 'client', label: 'Users', sublabel: 'Heartbeat / 5s', status: 'normal', position: { x: 20, y: 115 } },
          { id: 'co4-app', type: 'app_server', label: 'Presence Svc', sublabel: '500x Broadcast', status: 'bottleneck', latencyBadge: 'Amplified!', position: { x: 225, y: 115 } },
          { id: 'co4-db', type: 'sql_db', label: 'SQL DB', sublabel: 'Row Churn', status: 'bottleneck', latencyBadge: 'CPU 100%', position: { x: 430, y: 115 } },
        ],
        edges: [
          { id: 'coe4-1', source: 'co4-c', target: 'co4-app', label: 'Ping', animated: true, trafficStatus: 'normal' },
          { id: 'coe4-2', source: 'co4-app', target: 'co4-db', label: '500x Updates', animated: true, trafficStatus: 'congested' },
        ],
      },
    ],
    solutionWalkthroughSteps: [
      {
        stepNumber: 1,
        title: 'Persistent Stateful WebSocket Fleet',
        description:
          'Replace HTTP polling with long-lived bidirectional WebSocket connections terminated across horizontally scaled WS Gateways behind an L4/L7 Load Balancer.',
        metricsBadge: 'Empty Polls: 0 | Push Latency: <15ms | 20M Sockets',
        nodes: [
          { id: 'cs1-a', type: 'client', label: 'Alice', sublabel: 'WSS Open', status: 'healthy', position: { x: 15, y: 40 } },
          { id: 'cs1-b', type: 'client', label: 'Bob', sublabel: 'WSS Open', status: 'healthy', position: { x: 15, y: 190 } },
          { id: 'cs1-lb', type: 'load_balancer', label: 'L4 Load Balancer', sublabel: 'Conn Routing', status: 'healthy', position: { x: 200, y: 115 } },
          { id: 'cs1-ws', type: 'websocket_server', label: 'WS Fleet (400x)', sublabel: '50K sockets/pod', status: 'healthy', latencyBadge: '< 15ms', position: { x: 395, y: 115 } },
        ],
        edges: [
          { id: 'cse1-1', source: 'cs1-a', target: 'cs1-lb', label: 'WSS', animated: true, trafficStatus: 'optimized' },
          { id: 'cse1-2', source: 'cs1-b', target: 'cs1-lb', label: 'WSS', animated: true, trafficStatus: 'optimized' },
          { id: 'cse1-3', source: 'cs1-lb', target: 'cs1-ws', label: 'Bidirectional', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Redis Session Routing & Presence TTL',
        description:
          'Store user_id → ws_server_id session mappings and online heartbeat TTL keys (30s expiry) in Redis so any gateway instantly finds Bob’s host and online state.',
        metricsBadge: 'Lookup: <1ms | Presence: TTL Auto-Expire',
        nodes: [
          { id: 'cs2-ws1', type: 'websocket_server', label: 'WS Server A', sublabel: 'Alice', status: 'healthy', position: { x: 15, y: 40 } },
          { id: 'cs2-r', type: 'cache', label: 'Redis Session', sublabel: 'bob → ws-b + TTL', status: 'healthy', latencyBadge: '< 1ms', position: { x: 230, y: 115 } },
          { id: 'cs2-ws2', type: 'websocket_server', label: 'WS Server B', sublabel: 'Bob', status: 'healthy', position: { x: 435, y: 190 } },
        ],
        edges: [
          { id: 'cse2-1', source: 'cs2-ws1', target: 'cs2-r', label: 'Lookup Bob', animated: true, trafficStatus: 'optimized' },
          { id: 'cse2-2', source: 'cs2-r', target: 'cs2-ws2', label: 'Route Target', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 3,
        title: 'Durable Chat History (Partitioned NoSQL)',
        description:
          'Assign every message a monotonic Snowflake/time-ordered ID and persist to Cassandra/ScyllaDB partitioned by conversation_id BEFORE sending the ACK back to Alice.',
        metricsBadge: 'Durability: Zero Loss | Ordering: Strict per Chat',
        nodes: [
          { id: 'cs3-ws', type: 'websocket_server', label: 'WS Gateway', sublabel: 'Persist First', status: 'healthy', position: { x: 20, y: 115 } },
          { id: 'cs3-db', type: 'nosql_db', label: 'Cassandra/Scylla', sublabel: 'PK: chat_id, msg_id', status: 'healthy', latencyBadge: '4 TB/day', position: { x: 245, y: 115 } },
          { id: 'cs3-mq', type: 'message_queue', label: 'Kafka Bus', sublabel: 'Cross-Pod Sync', status: 'healthy', position: { x: 465, y: 115 } },
        ],
        edges: [
          { id: 'cse3-1', source: 'cs3-ws', target: 'cs3-db', label: 'Write + ACK', animated: true, trafficStatus: 'optimized' },
          { id: 'cse3-2', source: 'cs3-ws', target: 'cs3-mq', label: 'Route Msg', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Offline Delivery & Push Notification Workers',
        description:
          'If Redis shows Bob is offline, Kafka routes the message to a Notification Worker (APNs/FCM). When Bob reconnects, his client syncs missed messages using last_seen_msg_id.',
        metricsBadge: 'Delivery: 99.99% | Latency: 48ms p99 | Production Ready',
        nodes: [
          { id: 'cs4-c', type: 'client', label: 'Clients', sublabel: 'Alice & Bob', status: 'healthy', position: { x: 10, y: 120 } },
          { id: 'cs4-lb', type: 'load_balancer', label: 'L4 Balancer', sublabel: 'Multi-AZ', status: 'healthy', position: { x: 165, y: 120 } },
          { id: 'cs4-ws', type: 'websocket_server', label: 'WS Fleet', sublabel: 'Stateful + Ping', status: 'healthy', latencyBadge: '48ms p99', position: { x: 325, y: 120 } },
          { id: 'cs4-r', type: 'cache', label: 'Redis Presence', sublabel: 'Sessions + TTL', status: 'healthy', position: { x: 495, y: 20 } },
          { id: 'cs4-db', type: 'nosql_db', label: 'Message DB', sublabel: 'Wide-Column', status: 'healthy', position: { x: 495, y: 120 } },
          { id: 'cs4-mq', type: 'message_queue', label: 'Kafka Queue', sublabel: 'Sync / Offline', status: 'healthy', position: { x: 495, y: 220 } },
          { id: 'cs4-w', type: 'worker', label: 'Push Worker', sublabel: 'APNs / FCM', status: 'healthy', position: { x: 655, y: 220 } },
        ],
        edges: [
          { id: 'cse4-1', source: 'cs4-c', target: 'cs4-lb', label: 'WSS', animated: true, trafficStatus: 'optimized' },
          { id: 'cse4-2', source: 'cs4-lb', target: 'cs4-ws', label: 'Stream', animated: true, trafficStatus: 'optimized' },
          { id: 'cse4-3', source: 'cs4-ws', target: 'cs4-r', label: 'Session', animated: true, trafficStatus: 'optimized' },
          { id: 'cse4-4', source: 'cs4-ws', target: 'cs4-db', label: 'Persist', animated: true, trafficStatus: 'optimized' },
          { id: 'cse4-5', source: 'cs4-ws', target: 'cs4-mq', label: 'Fanout/Offline', animated: true, trafficStatus: 'optimized' },
          { id: 'cse4-6', source: 'cs4-mq', target: 'cs4-w', label: 'Push Alert', animated: true, trafficStatus: 'optimized' },
        ],
      },
    ],
  },
  editorialMarkdown: `# Editorial: Designing a Real-Time Chat System

Unlike standard CRUD APIs, real-time chat requires **stateful bidirectional connections**, **per-conversation ordering**, and **multi-device offline sync**.

## 1. Stateful WebSocket Tier + Stateless Services
- **WS Gateways (Stateful):** Hold ~50K open TCP connections per node, handle pings/heartbeats, and stream frames directly to connected clients.
- **Session Router (Redis):** Maps \`user_id -> [ws_node_id, device_id]\` and stores \`presence:{user_id}\` with a 30s TTL refreshed by client heartbeats.
- **Message Bus (Kafka):** Decouples cross-node delivery and triggers offline push notifications (APNs/FCM) when a recipient has no live socket.

## 2. Wide-Column Storage Schema (Cassandra / ScyllaDB)
\`\`\`sql
CREATE TABLE messages (
  conversation_id  UUID,
  message_id       BIGINT, -- Time-ordered Snowflake ID (guarantees sort!)
  sender_id        UUID,
  body             TEXT,
  client_msg_id    UUID,   -- Idempotency key for safe retries
  created_at       TIMESTAMP,
  PRIMARY KEY (conversation_id, message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);
\`\`\`
- **Why NoSQL?** Chat writes are append-heavy (4 TB/day), queries always slice by \`conversation_id\` with monotonic \`message_id\`, and zero cross-table JOINs are needed.

## 3. Message Delivery Flow & Ordering
1. Alice sends \`{ client_msg_id, conversation_id, body }\` over WebSocket.
2. Gateway assigns monotonic Snowflake \`message_id\` (never trust client clocks!).
3. Persists to Message DB, then sends **Sent ACK** to Alice.
4. Publishes to recipient's WS server queue via Kafka (or Redis Pub/Sub for ephemeral online dispatch).
5. If Bob is **online**: WS Server B delivers frame → Bob sends **Delivered ACK**.
6. If Bob is **offline**: Push Worker triggers APNs/FCM. On reconnect, Bob requests \`SYNC WHERE message_id > last_seen_id\`.

## 4. Group Chat Trade-Off
- **Small groups (<500 members):** Fan-out message ID to each member's inbox queue/topic on write.
- **Massive channels (Discord 100K+):** Keep a single channel message log and fan out only to currently active/subscribed WS nodes.`,
  deterministicRules: [
    {
      id: 'ch-ws-server',
      category: 'component',
      title: 'Stateful WebSocket Server Fleet',
      description: 'Real-time bidirectional chat requires a WebSocket Server tier reachable from Clients.',
      weight: 25,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponent: 'websocket_server',
      },
      passFeedback: 'Clients maintain persistent bidirectional connections through your WebSocket Server layer.',
      failFeedback: 'Add a WebSocket Server connected downstream of Client/Load Balancer instead of relying on HTTP polling.',
    },
    {
      id: 'ch-lb',
      category: 'topology',
      title: 'Load Balancer in Front of Stateful Gateways',
      description: 'Distribute tens of millions of concurrent connections evenly across WebSocket nodes.',
      weight: 10,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponents: ['load_balancer', 'api_gateway'],
      },
      passFeedback: 'Load Balancer distributes incoming WebSocket connections across the stateful fleet.',
      failFeedback: 'Route Clients through a Load Balancer (L4/L7) to scale WebSocket servers horizontally.',
    },
    {
      id: 'ch-mq',
      category: 'scaling',
      title: 'Message Queue for Async / Cross-Node Delivery',
      description: 'Route messages across WebSocket nodes and trigger offline push notifications via a Message Queue (Kafka).',
      weight: 20,
      check: {
        type: 'has_component',
        targetComponent: 'message_queue',
        minCount: 1,
      },
      passFeedback: 'Message Queue handles cross-server routing and durable offline delivery.',
      failFeedback: 'Add a Message Queue (Kafka/RabbitMQ) to route messages across WS servers and decouple offline push notifications.',
    },
    {
      id: 'ch-storage',
      category: 'component',
      title: 'Durable Message History Store (NoSQL/SQL)',
      description: 'Persist chat history durably before acknowledging delivery to the sender.',
      weight: 15,
      check: {
        type: 'has_component',
        targetComponents: ['nosql_db', 'sql_db'],
        minCount: 1,
      },
      passFeedback: 'Persistent database guarantees durable, ordered chat history across reconnects.',
      failFeedback: 'Add a NoSQL DB (Cassandra/DynamoDB) or SQL DB for durable chat history storage.',
    },
    {
      id: 'ch-presence-cache',
      category: 'scaling',
      title: 'Redis Cache for Session Mapping & Presence',
      description: 'Track user_id -> ws_server_id routing and online heartbeat TTLs in Redis.',
      weight: 15,
      check: {
        type: 'has_component',
        targetComponent: 'cache',
        minCount: 1,
      },
      passFeedback: 'Redis Cache provides fast session-to-server routing and TTL-based online presence.',
      failFeedback: 'Add a Redis Cache to map connected users to their WebSocket server and track online heartbeat TTLs.',
    },
    {
      id: 'ch-keywords',
      category: 'data_consistency',
      title: 'Presence, Ordering, or Offline Sync Strategy',
      description: 'Document key real-time mechanisms (heartbeat, presence, sticky sessions, snowflake, offline sync, push) in node tags/notes.',
      weight: 10,
      check: {
        type: 'node_metadata_keyword',
        keywords: ['presence', 'heartbeat', 'ping', 'session', 'sticky', 'offline', 'push', 'snowflake', 'order', 'ttl', 'idempot', 'pub/sub'],
      },
      passFeedback: 'Node metadata clearly specifies presence, session mapping, ordering, or offline sync behavior.',
      failFeedback: 'Annotate your WebSocket/Redis/Queue nodes with notes like heartbeat TTL, session mapping, offline sync, or Snowflake ID ordering.',
    },
    {
      id: 'ch-scratchpad',
      category: 'scratchpad',
      title: 'Chat Schema & Ordering in Scratchpad',
      description: 'Outline messages schema (conversation_id, message_id) or WebSocket events in the Scratchpad.',
      weight: 5,
      check: {
        type: 'scratchpad_keyword',
        keywords: ['conversation_id', 'message_id', 'websocket', 'wss', 'ack', 'snowflake', 'presence', 'offline', 'push'],
      },
      passFeedback: 'Scratchpad documents chat schema keys, ACK flow, or WebSocket event contracts.',
      failFeedback: 'Use the Scratchpad to specify the messages table keys (conversation_id, message_id) and sent/delivered ACK flow.',
    },
    {
      id: 'ch-no-direct-db',
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to DB/Cache',
      description: 'Clients must never read or write chat history or presence caches directly.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['sql_db', 'nosql_db', 'cache'],
      },
      passFeedback: 'No direct client-to-storage connections detected.',
      failFeedback: 'Remove direct edges from Client to database/cache nodes; communicate via WebSocket/App Servers.',
    },
  ],
  llmRubricPrompt:
    'Evaluate the Real-Time Chat design on stateful WebSocket horizontal scaling, Redis user-to-node session routing + heartbeat presence TTL, Cassandra/wide-column schema with time-ordered IDs, Kafka offline queues + push notifications, and idempotent ACK delivery.',
};

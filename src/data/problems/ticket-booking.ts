import type { SystemDesignProblem } from '@/lib/grading/types';

export const ticketBookingProblem: SystemDesignProblem = {
  id: 'prob-ticket-booking',
  slug: 'ticket-booking',
  order: 5,
  title: 'Design a High-Concurrency Ticket Booking System',
  shortTitle: 'Ticket Booking',
  difficulty: 'Hard',
  track: 'distributed-data',
  category: ['Concurrency', 'Transactions', 'Distributed Locks'],
  acceptanceRate: '34.9%',
  scaleMetrics: {
    dau: '50M Users',
    readQps: '150K RPS',
    writeQps: '25K Holds/s',
    latencySla: '< 300ms | 0 Double-Books',
    targetScale: '100K Flash Spike',
  },
  summary:
    'Design an event ticketing system (like Ticketmaster) where 100,000+ fans click the exact same seat during a stadium concert on-sale. Guarantee zero double-bookings, temporary 10-minute seat holds, and idempotent payment processing.',
  functionalRequirements: [
    'Browse events, venues, and live seat availability maps.',
    'Temporarily hold/reserve selected seats for 10 minutes while the user checks out.',
    'Atomically convert a valid hold into a confirmed booking upon payment success — NEVER double-book a seat.',
    'Automatically release expired seat holds back into inventory after 10 minutes.',
  ],
  nonFunctionalRequirements: [
    'Strong consistency (ACID) on seat allocation and booking confirmation — zero race conditions.',
    'Graceful flash-sale traffic absorption (virtual waiting queue / rate limiting during stadium drops).',
    'Idempotent payment & booking APIs so client retries or webhook duplicates never double-charge.',
    'High read throughput for browsing event catalogs and seat maps.',
  ],
  envelopeHints: [
    {
      title: 'Flash-Sale Contention Math',
      detail: '100,000 fans clicking Seat A1 within 1 second = 100K writes competing for ONE row. Without a Redis lock or virtual queue, PostgreSQL row-lock queues immediately time out.',
    },
    {
      title: 'Two-Phase Seat Hold',
      detail: 'Phase 1: Acquire temporary hold in Redis (SET lock:seat:A1 user_id NX EX 600) for fast rejection. Phase 2: Confirm inside a SQL ACID transaction verifying status = HELD & hold_owner = user_id.',
    },
    {
      title: 'Eventual vs Strong Consistency',
      detail: 'Event catalog, images, and search can be eventually consistent (CDN + Elasticsearch + Redis). Seat reservation & payment MUST use strong ACID guarantees in SQL.',
    },
  ],
  starterTemplate: {
    nodes: [
      {
        id: 'tb-client',
        type: 'client',
        label: 'Concert Fans',
        sublabel: '100K Flash Spike',
        tags: ['HTTPS'],
        notes: 'Fans competing for the same seats at 10:00:00 AM.',
        position: { x: 50, y: 210 },
      },
      {
        id: 'tb-lb',
        type: 'load_balancer',
        label: 'Load Balancer',
        sublabel: 'L7 Multi-AZ',
        tags: ['Multi-AZ'],
        notes: '',
        position: { x: 270, y: 210 },
      },
      {
        id: 'tb-app',
        type: 'app_server',
        label: 'Booking Service',
        sublabel: 'Stateless API',
        tags: ['Idempotent'],
        notes: '',
        position: { x: 500, y: 210 },
      },
    ],
    edges: [
      { id: 'tb-e1', source: 'tb-client', target: 'tb-lb', label: 'POST /hold' },
      { id: 'tb-e2', source: 'tb-lb', target: 'tb-app', label: 'HTTP' },
    ],
  },
  visualExplanation: {
    problemOverviewSteps: [
      {
        stepNumber: 1,
        title: '100K Fans Click Seat A1 Simultaneously',
        description:
          'At 10:00:00 AM sharp, 100,000 fans hit POST /book for the exact same front-row Seat A1 in parallel across dozens of app server pods.',
        metricsBadge: 'Contention: 100K req/s on 1 Seat | Status: Critical',
        nodes: [
          { id: 'to1-c', type: 'client', label: '100K Fans', sublabel: 'Click Seat A1!', status: 'bottleneck', latencyBadge: 'Flash Herd', position: { x: 15, y: 120 } },
          { id: 'to1-app', type: 'app_server', label: 'Booking Pods', sublabel: 'Concurrent TXs', status: 'normal', position: { x: 215, y: 120 } },
          { id: 'to1-db', type: 'sql_db', label: 'Seats Table', sublabel: 'Row: Seat A1', status: 'bottleneck', latencyBadge: 'Hot Row!', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'toe1-1', source: 'to1-c', target: 'to1-app', label: '100K /hold', animated: true, trafficStatus: 'congested' },
          { id: 'toe1-2', source: 'to1-app', target: 'to1-db', label: 'SELECT A1', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 2,
        title: 'TOCTOU Race Condition = Double-Booking!',
        description:
          'Without locking, Thread 1 and Thread 2 both execute SELECT status FROM seats WHERE id="A1" -> "AVAILABLE", then both execute UPDATE status="BOOKED". Two fans buy the same seat!',
        metricsBadge: 'Double-Bookings: DETECTED | Data Integrity: FAILED',
        nodes: [
          { id: 'to2-t1', type: 'app_server', label: 'Pod A (User 1)', sublabel: 'Reads AVAILABLE', status: 'bottleneck', latencyBadge: 'Books A1!', position: { x: 15, y: 40 } },
          { id: 'to2-t2', type: 'app_server', label: 'Pod B (User 2)', sublabel: 'Reads AVAILABLE', status: 'bottleneck', latencyBadge: 'Books A1!', position: { x: 15, y: 190 } },
          { id: 'to2-db', type: 'sql_db', label: 'Seats DB', sublabel: 'NO LOCK / NO CHECK', status: 'bottleneck', latencyBadge: 'CORRUPTED', position: { x: 265, y: 115 } },
        ],
        edges: [
          { id: 'toe2-1', source: 'to2-t1', target: 'to2-db', label: 'UPDATE A1', animated: true, trafficStatus: 'congested' },
          { id: 'toe2-2', source: 'to2-t2', target: 'to2-db', label: 'OVERWRITE A1', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 3,
        title: 'DB Connection Pool Collapse on Hot Lock',
        description:
          'Adding a naive SQL FOR UPDATE lock stops double-booking—but 99,999 waiting connections now pile up holding DB sockets until the entire database stalls for every event.',
        metricsBadge: 'Waiting Conns: 100K | DB CPU: 99% | All Events Down',
        nodes: [
          { id: 'to3-c', type: 'client', label: 'Flash Crowd', sublabel: '100K Waiting', status: 'bottleneck', latencyBadge: 'Timeouts', position: { x: 15, y: 120 } },
          { id: 'to3-app', type: 'app_server', label: 'Booking API', sublabel: 'Threads Blocked', status: 'bottleneck', latencyBadge: 'Pool Full', position: { x: 215, y: 120 } },
          { id: 'to3-db', type: 'sql_db', label: 'PostgreSQL', sublabel: 'Row Lock Queue', status: 'bottleneck', latencyBadge: 'Lock Convoy', position: { x: 420, y: 120 } },
        ],
        edges: [
          { id: 'toe3-1', source: 'to3-c', target: 'to3-app', label: 'Retry Storm', animated: true, trafficStatus: 'congested' },
          { id: 'toe3-2', source: 'to3-app', target: 'to3-db', label: 'FOR UPDATE', animated: true, trafficStatus: 'congested' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Abandoned Carts & Duplicate Payment Charges',
        description:
          'Users close their browser mid-checkout, leaving seats locked forever—or retry slow payment calls without idempotency keys and get charged twice!',
        metricsBadge: 'Zombie Seats: 32% | Duplicate Charges: Critical',
        nodes: [
          { id: 'to4-app', type: 'app_server', label: 'Checkout Svc', sublabel: 'No Idempotency', status: 'bottleneck', latencyBadge: '2× Charge', position: { x: 20, y: 120 } },
          { id: 'to4-db', type: 'sql_db', label: 'Bookings DB', sublabel: 'No Hold TTL', status: 'bottleneck', latencyBadge: 'Zombie Holds', position: { x: 255, y: 120 } },
        ],
        edges: [
          { id: 'toe4-1', source: 'to4-app', target: 'to4-db', label: 'Stuck HELD', animated: true, trafficStatus: 'congested' },
        ],
      },
    ],
    solutionWalkthroughSteps: [
      {
        stepNumber: 1,
        title: 'Rate Limiter / Waiting Room + Load Balancer',
        description:
          'Smooth out 100K flash-sale bursts at the edge using a Virtual Waiting Room (API Gateway / Rate Limiter) so downstream booking pods stay within safe concurrency limits.',
        metricsBadge: 'Surge: Metered | Backend Protected | Fair Queue',
        nodes: [
          { id: 'ts1-c', type: 'client', label: '100K Fans', sublabel: 'Concert Drop', status: 'normal', position: { x: 10, y: 115 } },
          { id: 'ts1-rl', type: 'rate_limiter', label: 'Wait Room / RL', sublabel: 'Admit Controlled', status: 'healthy', latencyBadge: 'Fair FIFO', position: { x: 190, y: 115 } },
          { id: 'ts1-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Multi-AZ', status: 'healthy', position: { x: 375, y: 115 } },
          { id: 'ts1-app', type: 'app_server', label: 'Booking API', sublabel: 'Safe RPS', status: 'healthy', position: { x: 550, y: 115 } },
        ],
        edges: [
          { id: 'tse1-1', source: 'ts1-c', target: 'ts1-rl', label: '100K Spike', animated: true, trafficStatus: 'normal' },
          { id: 'tse1-2', source: 'ts1-rl', target: 'ts1-lb', label: 'Metered', animated: true, trafficStatus: 'optimized' },
          { id: 'tse1-3', source: 'ts1-lb', target: 'ts1-app', label: 'Balanced', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 2,
        title: 'Redis Distributed Lock + 10-Min TTL Seat Hold',
        description:
          'On seat selection, run atomic Redis SET seat:A1 user_id NX EX 600. 1 fan wins instantly; 99,999 competing requests fail fast in <1ms WITHOUT touching SQL! Expired holds auto-release at 600s.',
        metricsBadge: 'Winners: 1 | Losers Rejected: <1ms | Hold TTL: 10m',
        nodes: [
          { id: 'ts2-app', type: 'app_server', label: 'Booking API', sublabel: 'Hold Seat A1', status: 'healthy', position: { x: 15, y: 115 } },
          { id: 'ts2-r', type: 'cache', label: 'Redis Lock', sublabel: 'SET NX EX 600', status: 'healthy', latencyBadge: '1 Winner', position: { x: 245, y: 40 } },
          { id: 'ts2-db', type: 'sql_db', label: 'SQL Bookings', sublabel: 'Shielded!', status: 'healthy', position: { x: 245, y: 190 } },
        ],
        edges: [
          { id: 'tse2-1', source: 'ts2-app', target: 'ts2-r', label: 'SET NX EX 600', animated: true, trafficStatus: 'optimized' },
          { id: 'tse2-2', source: 'ts2-app', target: 'ts2-db', label: '1 Valid Hold', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 3,
        title: 'SQL ACID Transaction + Pessimistic Lock',
        description:
          'Authoritative state lives in PostgreSQL. On commit, verify hold ownership + expiry inside an ACID transaction with SELECT ... FOR UPDATE (or conditional UPDATE + version/UNIQUE constraint) and an idempotency key.',
        metricsBadge: 'Double-Books: 0 | Integrity: ACID Serializable',
        nodes: [
          { id: 'ts3-app', type: 'app_server', label: 'Booking API', sublabel: 'Idempotency Key', status: 'healthy', position: { x: 15, y: 115 } },
          { id: 'ts3-r', type: 'cache', label: 'Redis Lock', sublabel: 'Fast Gate', status: 'healthy', position: { x: 235, y: 40 } },
          { id: 'ts3-db', type: 'sql_db', label: 'PostgreSQL', sublabel: 'ACID + FOR UPDATE', status: 'healthy', latencyBadge: '0 Races', position: { x: 235, y: 190 } },
        ],
        edges: [
          { id: 'tse3-1', source: 'ts3-app', target: 'ts3-r', label: 'Verify Hold', animated: true, trafficStatus: 'optimized' },
          { id: 'tse3-2', source: 'ts3-app', target: 'ts3-db', label: 'ACID Commit', animated: true, trafficStatus: 'optimized' },
        ],
      },
      {
        stepNumber: 4,
        title: 'Async Payment, Email & Expired Hold Cleanup',
        description:
          'Decouple slow Stripe webhooks, PDF ticket generation, and notification emails via Kafka + Workers. A reconciliation job cleans any expired HELD rows in SQL back to AVAILABLE.',
        metricsBadge: 'Double-Books: 0 | Hold p99: 42ms | Production Ready',
        nodes: [
          { id: 'ts4-c', type: 'client', label: 'Fans', sublabel: '100K Drop', status: 'healthy', position: { x: 5, y: 120 } },
          { id: 'ts4-rl', type: 'rate_limiter', label: 'Wait Room / GW', sublabel: 'Burst Shield', status: 'healthy', position: { x: 155, y: 120 } },
          { id: 'ts4-app', type: 'app_server', label: 'Booking API', sublabel: 'Idempotent', status: 'healthy', latencyBadge: '42ms p99', position: { x: 315, y: 120 } },
          { id: 'ts4-r', type: 'cache', label: 'Redis Locks', sublabel: 'SET NX EX 600', status: 'healthy', position: { x: 485, y: 20 } },
          { id: 'ts4-db', type: 'sql_db', label: 'PostgreSQL', sublabel: 'ACID + Locks', status: 'healthy', position: { x: 485, y: 120 } },
          { id: 'ts4-mq', type: 'message_queue', label: 'Kafka Events', sublabel: 'Pay / Notify', status: 'healthy', position: { x: 485, y: 220 } },
          { id: 'ts4-w', type: 'worker', label: 'Order Worker', sublabel: 'Stripe + PDF', status: 'healthy', position: { x: 650, y: 220 } },
        ],
        edges: [
          { id: 'tse4-1', source: 'ts4-c', target: 'ts4-rl', label: 'Drop', animated: true, trafficStatus: 'optimized' },
          { id: 'tse4-2', source: 'ts4-rl', target: 'ts4-app', label: 'Admit', animated: true, trafficStatus: 'optimized' },
          { id: 'tse4-3', source: 'ts4-app', target: 'ts4-r', label: 'Hold TTL', animated: true, trafficStatus: 'optimized' },
          { id: 'tse4-4', source: 'ts4-app', target: 'ts4-db', label: 'ACID TX', animated: true, trafficStatus: 'optimized' },
          { id: 'tse4-5', source: 'ts4-app', target: 'ts4-mq', label: 'Confirmed', animated: true, trafficStatus: 'optimized' },
          { id: 'tse4-6', source: 'ts4-mq', target: 'ts4-w', label: 'Fulfill', animated: true, trafficStatus: 'optimized' },
        ],
      },
    ],
  },
  editorialMarkdown: `# Editorial: High-Concurrency Ticket Booking System

Ticket booking combines **extreme single-row contention** during stadium drops with **zero-tolerance financial correctness** (never double-book, never double-charge).

## 1. Defense in Depth Against Double-Booking
Never rely on Redis alone for financial correctness—Redis failover or GC pauses can momentarily expire/lose a lock. Use **two layers**:
1. **Fast Gate (Redis):** \`SET lock:seat:{id} {user_id} NX EX 600\` rejects 99,999 losing requests in <1ms before they touch SQL.
2. **Authoritative Gate (PostgreSQL ACID):** Confirm booking inside a transaction with a conditional update or pessimistic lock AND a \`UNIQUE(event_id, seat_id)\` constraint on confirmed tickets:
\`\`\`sql
BEGIN;
UPDATE event_seats
SET status = 'BOOKED', booked_by = $1, version = version + 1
WHERE event_id = $2 AND seat_id = $3
  AND status = 'HELD' AND held_by = $1 AND hold_expires_at > NOW();
-- Check rowCount === 1; otherwise ROLLBACK!
INSERT INTO bookings (idempotency_key, user_id, seat_id, status)
VALUES ($4, $1, $3, 'CONFIRMED');
COMMIT;
\`\`\`

## 2. API Contracts & Idempotency
\`\`\`http
POST /api/v1/events/:eventId/holds
Headers:  Idempotency-Key: uuid-v4
Request:  { "seatIds": ["A1", "A2"] }
Response: 201 Created -> { "holdId": "h_89", "expiresAt": "2026-12-30T13:10:00Z" }

POST /api/v1/bookings/confirm
Headers:  Idempotency-Key: uuid-v4
Request:  { "holdId": "h_89", "paymentToken": "tok_..." }
Response: 200 OK -> { "bookingId": "b_42", "status": "CONFIRMED" }
\`\`\`

## 3. Handling Expired Holds & Payments
- **Hold TTL:** Redis expires locks automatically after 600s; SQL uses \`hold_expires_at\` so expired holds become claimable even if a cleanup cron lags.
- **Reconciliation Worker:** Periodically resets stale \`HELD\` rows where \`hold_expires_at < NOW()\` back to \`AVAILABLE\` and reconciles late payment webhooks (refund if seat already released).
- **Virtual Waiting Room:** During 100K+ flash drops, admit users in batches via signed queue tokens behind the API Gateway / Rate Limiter.

## 4. Separating Read vs. Write Paths
- Event discovery & full-text search → **Search Index (Elasticsearch)** + **CDN**.
- Live seat-map overlays → **Read Replicas** + short-TTL Redis snapshot (1–3s).
- Holds, confirms, refunds → **SQL Primary (Strong ACID)** partitioned by \`event_id\`.`,
  deterministicRules: [
    {
      id: 'tb-lb-edge',
      category: 'topology',
      title: 'Load Balancer / Waiting Room Edge Protection',
      description: 'Route flash-sale client traffic through a Load Balancer, API Gateway, or Rate Limiter before Booking App Servers.',
      weight: 15,
      check: {
        type: 'edge_exists',
        sourceComponent: 'client',
        targetComponents: ['load_balancer', 'api_gateway', 'rate_limiter'],
      },
      passFeedback: 'Edge tier protects Booking Services from raw 100K flash-sale spikes.',
      failFeedback: 'Add a Load Balancer, API Gateway, or Rate Limiter / Waiting Room in front of Booking App Servers.',
    },
    {
      id: 'tb-redis-hold',
      category: 'scaling',
      title: 'Redis Distributed Lock / TTL Seat Hold Layer',
      description: 'Use Redis Cache for fast atomic seat holds (SET NX EX 600) so losing contenders fail in <1ms without overwhelming SQL.',
      weight: 20,
      check: {
        type: 'edge_exists',
        sourceComponent: 'app_server',
        targetComponent: 'cache',
      },
      passFeedback: 'Redis shields PostgreSQL by absorbing concurrent seat-hold contention with temporary TTL locks.',
      failFeedback: 'Connect a Redis Cache node from your Booking App Server to handle temporary 10-minute TTL seat holds and distributed locking.',
    },
    {
      id: 'tb-sql-acid',
      category: 'data_consistency',
      title: 'ACID Relational Database (SQL DB) for Bookings',
      description: 'Ticket confirmation requires strong ACID transactional integrity (SQL DB) to guarantee zero double-bookings.',
      weight: 20,
      check: {
        type: 'edge_exists',
        sourceComponent: 'app_server',
        targetComponent: 'sql_db',
      },
      passFeedback: 'Authoritative booking state is backed by an ACID SQL DB — zero double-bookings!',
      failFeedback: 'Connect a SQL DB (PostgreSQL/MySQL) to your Booking App Server for strict ACID transactions on final booking confirmation.',
    },
    {
      id: 'tb-mq-payment',
      category: 'scaling',
      title: 'Async Message Queue for Payments & Fulfillment',
      description: 'Decouple payment webhooks, ticket PDF generation, and email notifications using a Message Queue.',
      weight: 15,
      check: {
        type: 'has_component',
        targetComponent: 'message_queue',
        minCount: 1,
      },
      passFeedback: 'Message Queue decouples slow payment fulfillment, notifications, and retry workflows.',
      failFeedback: 'Add a Message Queue (Kafka/RabbitMQ) to decouple payment notifications, email/PDF tickets, and webhook retries.',
    },
    {
      id: 'tb-worker',
      category: 'component',
      title: 'Fulfillment / Hold-Expiry Worker Service',
      description: 'Workers process payment confirmations, refunds, and abandoned hold cleanup asynchronously.',
      weight: 5,
      check: {
        type: 'has_component',
        targetComponent: 'worker',
        minCount: 1,
      },
      passFeedback: 'Background Worker handles fulfillment and expired hold reconciliation cleanly.',
      failFeedback: 'Add a Worker node consuming from your queue for payment fulfillment, ticket issuance, and expired hold cleanup.',
    },
    {
      id: 'tb-concurrency-tags',
      category: 'data_consistency',
      title: 'Locking, TTL & Idempotency Annotations',
      description: 'Document concurrency controls (lock, pessimistic, optimistic, TTL, ACID, idempotency, NX) in node tags/notes.',
      weight: 15,
      check: {
        type: 'node_metadata_keyword',
        keywords: ['lock', 'pessimistic', 'optimistic', 'for update', 'ttl', '600', '10 min', '10m', 'acid', 'idempot', 'nx', 'concurrency', 'redlock'],
      },
      passFeedback: 'Node metadata clearly defines locking, TTL hold expiry, ACID isolation, or idempotency safeguards.',
      failFeedback: 'Open Node Inspector on Redis & SQL DB and tag/note your concurrency strategy (e.g., Distributed Lock, Pessimistic Lock, TTL, ACID Transactions, Idempotent).',
    },
    {
      id: 'tb-scratchpad-tx',
      category: 'scratchpad',
      title: 'Idempotency & Booking Transaction Schema in Scratchpad',
      description: 'Detail hold/confirm endpoints, Idempotency-Key header, or seat status schema (HELD/BOOKED) in the Scratchpad.',
      weight: 10,
      check: {
        type: 'scratchpad_keyword',
        keywords: ['idempot', 'hold', 'lock', 'for update', 'transaction', 'unique', 'expires', 'ttl', 'acid', 'booked'],
      },
      passFeedback: 'Scratchpad documents concrete transactional guarantees, hold expiry, or idempotency keys.',
      failFeedback: 'Document the two-phase hold/confirm API, Idempotency-Key header, or SQL transaction / UNIQUE constraint in the Scratchpad.',
    },
    {
      id: 'tb-no-direct-db',
      category: 'topology',
      title: 'Anti-Pattern: Client Directly Connected to SQL/Redis',
      description: 'Clients must never hold seats or write booking rows directly.',
      weight: 15,
      isAntiPattern: true,
      check: {
        type: 'no_direct_edge',
        sourceComponent: 'client',
        targetComponents: ['sql_db', 'nosql_db', 'cache'],
      },
      passFeedback: 'No direct client-to-storage connections detected.',
      failFeedback: 'Critical security flaw: Client connects directly to database or Redis lock store.',
    },
  ],
  llmRubricPrompt:
    'Evaluate the High-Concurrency Ticket Booking system for defense-in-depth locking (Redis SET NX EX TTL fast gate + PostgreSQL ACID transaction/FOR UPDATE/UNIQUE constraint), flash-sale waiting room/rate limiter, idempotency keys for payments, expired-hold cleanup, and read/write separation.',
};

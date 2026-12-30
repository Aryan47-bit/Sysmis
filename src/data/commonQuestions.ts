import type { SystemDesignProblem } from '@/lib/grading/types';

export type FaqCategory =
  | 'Getting Started'
  | 'Building Blocks'
  | 'Databases & Storage'
  | 'Scaling & Traffic'
  | 'How Interviews Work';

export interface CommonQuestion {
  id: string;
  category: FaqCategory;
  question: string;
  shortAnswer: string;
  analogy: string;
  details: string[];
  relatedProblemSlugs?: string[];
}

export const FAQ_CATEGORIES: Array<'All' | FaqCategory> = [
  'All',
  'Getting Started',
  'Building Blocks',
  'Databases & Storage',
  'Scaling & Traffic',
  'How Interviews Work',
];

export const COMMON_QUESTIONS: CommonQuestion[] = [
  {
    id: 'faq-how-to-start',
    category: 'Getting Started',
    question: 'I have zero system design experience. How do I read a question without freezing?',
    shortAnswer:
      'Never start by drawing boxes. Follow the 4-step Hello Interview + ByteByteGo order: (1) What does the app do? (2) What data does it save? (3) Sketch the simplest 3-box version. (4) Find what breaks at high traffic and fix one bottleneck at a time.',
    analogy:
      'You would not buy bricks before sketching a floor plan. Start with "a customer walks in and buys coffee" before worrying about drive-through lanes.',
    details: [
      'Pick just 2–3 core features (e.g., for URL Shortener: "create a short link" and "redirect when clicked"). Ignore bonus features at first.',
      'List the main things the app remembers in plain English (e.g., Short Link, User, Order).',
      'Always sketch Client → Server → Database first — then ask "what happens if 10,000 people click at once?"',
    ],
    relatedProblemSlugs: ['url-shortener', 'pastebin'],
  },
  {
    id: 'faq-framework',
    category: 'How Interviews Work',
    question: 'What step-by-step framework do top YouTube channels (ByteByteGo, Hello Interview, NeetCode, Gaurav Sen) use?',
    shortAnswer:
      'They all follow the same four stages: Requirements & Scope → Core Data & Simple Requests → Simple Working Design ("Scale from Zero") → Deep Dive on the Main Bottleneck.',
    analogy:
      'Like zooming in on a map: country view first (requirements), then city roads (high-level boxes), then fixing the one jammed intersection (deep dive).',
    details: [
      'ByteByteGo focuses on "Scale from Zero": start with 1 box, watch it crack under load, add 1 fix at a time.',
      'Hello Interview teaches a crisp routine: Functional Requirements → Non-Functional Goals → Core Entities → Simple APIs → High-Level Diagram → Deep Dives.',
      'NeetCode & Gaurav Sen emphasize first principles: understand *why* a component exists (with everyday examples) before naming a specific brand like Redis or Kafka.',
    ],
    relatedProblemSlugs: ['url-shortener', 'news-feed', 'ticket-booking'],
  },
  {
    id: 'faq-queue-vs-http',
    category: 'Building Blocks',
    question: 'When do I need a Message Queue instead of just calling another server directly?',
    shortAnswer:
      'Use a Message Queue whenever the task is slow or does not need an instant answer — like sending emails, resizing videos, updating follower feeds, or retrying failed webhooks.',
    analogy:
      'Calling a server directly is like a waiter standing beside the stove waiting 15 minutes for pasta before greeting the next guest. A Message Queue is the kitchen ticket rail: clip the ticket, walk right back to guests, and the chef (Worker) cooks tickets safely in order.',
    details: [
      'Bonus reliability: if the background Worker restarts or crashes, the ticket stays pinned safely in the Queue instead of vanishing.',
      'Smooths spikes: if 50,000 people upload photos in 1 minute, Workers process them steadily without crashing your main web servers.',
      'Skip a Queue when the user needs the exact result right now (like checking a password or fetching a search result).',
    ],
    relatedProblemSlugs: ['webhook-relay', 'news-feed', 'video-streaming'],
  },
  {
    id: 'faq-url-shortener-cache',
    category: 'Scaling & Traffic',
    question: 'Why does a URL Shortener need a Cache (Redis) in addition to a Database?',
    shortAnswer:
      'Because 100 people click short links for every 1 person who creates one. Reading the same viral link from a slow disk database 100,000 times a second jams it — a Cache answers 95% of clicks from fast memory in ~1 millisecond.',
    analogy:
      'Like a coat-check counter: instead of walking down to the basement warehouse every time someone asks for the same popular coat, keep the hottest 20% of coats hanging right behind the front desk.',
    details: [
      'Always keep the Database too! Memory (Redis) can reset on a crash, so the Database is the permanent book of truth.',
      'Use an expiration rule (TTL / LRU) so old forgotten links automatically clear out and memory never overflows.',
    ],
    relatedProblemSlugs: ['url-shortener', 'kv-cache'],
  },
  {
    id: 'faq-sql-vs-nosql',
    category: 'Databases & Storage',
    question: 'How do I choose between SQL DB and NoSQL DB without overthinking it?',
    shortAnswer:
      'Choose SQL when mistakes cannot happen (money, orders, ticket seats, user accounts). Choose NoSQL when data is massive, append-heavy, and simple to look up by ID (chat history, activity feeds, logs, shopping carts).',
    analogy:
      'SQL is a strict bank accounting ledger where every column and rule must balance. NoSQL is a huge wall of labeled folders organized by user or conversation ID.',
    details: [
      'Need strict "all-or-nothing" transactions (ACID) or unique constraints? Pick SQL (PostgreSQL / MySQL).',
      'Storing billions of chat messages or click logs with simple key/time lookups and no complex table joins? Pick NoSQL (Cassandra / DynamoDB).',
      'Need to store big files like photos, PDFs, or videos? Pick NEITHER — use Object Storage (S3) and store only the file link in the database!',
    ],
    relatedProblemSlugs: ['ticket-booking', 'chat-system', 'payment-ledger'],
  },
  {
    id: 'faq-redis-vs-sql-lock',
    category: 'Databases & Storage',
    question: 'In Ticket Booking, if SQL already stops double-bookings, why add a Redis lock too?',
    shortAnswer:
      'SQL alone is accurate for small crowds, but when 100,000 fans click Seat A1 in the same second, 99,999 waiting connections lock up the entire database. Redis rejects the 99,999 losing clicks in <1ms so SQL only handles the 1 winner safely.',
    analogy:
      'Redis is the velvet-rope bouncer outside the bank vault. SQL is the actual vault lock that double-checks ownership before transferring money.',
    details: [
      'Phase 1 (Redis temporary hold): `SET lock:seat:A1 user_id NX EX 600` holds the seat for 10 minutes and auto-releases if the user closes their tab.',
      'Phase 2 (SQL ACID commit): verifies `status = HELD` and `hold_owner = user_id` inside a real transaction before charging payment.',
    ],
    relatedProblemSlugs: ['ticket-booking', 'flash-deal-inventory', 'coupon-engine'],
  },
  {
    id: 'faq-cache-vs-cdn',
    category: 'Building Blocks',
    question: 'What is the difference between a Redis Cache and a CDN?',
    shortAnswer:
      'A CDN sits out in cities close to users to serve public files (photos, videos, static pages). A Redis Cache sits privately inside your backend close to your servers to speed up database lookups and personalized data.',
    analogy:
      'A CDN is neighborhood convenience stores across the country stocking bottled water. Redis is the small fridge right behind the coffee shop counter.',
    details: [
      'Use a CDN for images, videos, CSS/JS bundles, and public blog posts that are identical for everyone.',
      'Use Redis for private or dynamic data: user profiles, rate-limit counters, temporary seat holds, sessions, and precomputed feeds.',
      'Large apps happily use BOTH at the same time!',
    ],
    relatedProblemSlugs: ['image-hosting', 'blog-cms', 'video-streaming'],
  },
  {
    id: 'faq-lb-vs-gw-vs-rl',
    category: 'Building Blocks',
    question: 'Load Balancer vs. API Gateway vs. Rate Limiter — how are they different?',
    shortAnswer:
      'A Load Balancer spreads traffic evenly across identical servers. An API Gateway adds smart front-door rules (login checks, URL routing). A Rate Limiter stops abusive users or bots from sending too many requests.',
    analogy:
      'At an airport: the Rate Limiter caps how many people enter the line, the API Gateway is security checking boarding passes and pointing to your terminal, and the Load Balancer routes you to the shortest open lane.',
    details: [
      'In simple designs, a Load Balancer is the default front door in front of your App Servers.',
      'In real production setups, all three features often run together right at the edge before requests touch backend code.',
    ],
    relatedProblemSlugs: ['rate-limiter', 'api-gateway-proxy'],
  },
  {
    id: 'faq-client-db-direct',
    category: 'Getting Started',
    question: 'Why can the Client never connect directly to the Database?',
    shortAnswer:
      'Three huge reasons: Security (anyone could read/wipe everyone’s data), Validation (users could bypass rules and pay $0.01), and Scale (100,000 browsers opening database connections immediately crashes it).',
    analogy:
      'You never let restaurant customers walk straight into the walk-in freezer and take food — they order at the counter (App Server) so staff verify payment and keep stock organized.',
    details: [
      'Always route `Client → Entry Layer (Load Balancer / Gateway) → App Server → Database / Cache`.',
      'Sysmis highlights direct `Client → Storage` edges in pulsing red on the canvas so you spot this anti-pattern immediately.',
    ],
    relatedProblemSlugs: ['url-shortener', 'shopping-cart'],
  },
  {
    id: 'faq-media-files',
    category: 'Databases & Storage',
    question: 'Where should I store uploaded photos, PDFs, or videos?',
    shortAnswer:
      'Always store large binary files in Object Storage (like AWS S3) and deliver them through a CDN. Save only the small text URL/link (plus file size/type) inside your SQL or NoSQL database.',
    analogy:
      'Put bulky furniture inside a warehouse (S3), and keep just the tiny barcode sticker (URL) inside your desk folder (Database).',
    details: [
      'Bonus pattern: use pre-signed upload URLs so clients upload giant files straight to S3 without choking your App Server memory.',
      'For videos (YouTube) or large drives (Dropbox), split files into small chunks so uploads can resume and transcode in parallel.',
    ],
    relatedProblemSlugs: ['image-hosting', 'video-streaming', 'file-storage-drive'],
  },
  {
    id: 'faq-read-replica-vs-shard',
    category: 'Scaling & Traffic',
    question: 'When should I use Read Replicas vs. Sharding?',
    shortAnswer:
      'Use Read Replicas first when too many people are *reading* the same data. Use Sharding only when your data gets too huge to fit on one disk OR write traffic overwhelms a single main database.',
    analogy:
      'Read Replicas = photocopying a menu so 50 diners read at once. Sharding = splitting a giant A–Z phonebook into 4 separate binders (A–F, G–M, N–S, T–Z).',
    details: [
      'Read Replicas are much simpler to operate — start there before jumping to sharding.',
      'Pick a smart shard key (like `short_code` or `user_id`) so lookups jump straight to one binder instead of searching all of them.',
    ],
    relatedProblemSlugs: ['url-shortener', 'news-feed', 'distributed-kv-store'],
  },
  {
    id: 'faq-idempotency',
    category: 'How Interviews Work',
    question: 'What does "Idempotency" mean, and why do interviewers love asking about it?',
    shortAnswer:
      'It means safely repeating the exact same request twice (for example when mobile Wi-Fi drops and retries) still produces only ONE side effect — never charging a card or booking a seat twice.',
    analogy:
      'Pressing an elevator button for Floor 5 ten times in a row only takes you to Floor 5 once.',
    details: [
      'Clients send a unique `Idempotency-Key` (UUID) on writes like payments, bookings, and webhooks.',
      'The server saves that key alongside the result so any duplicate retry simply returns the saved reply instead of repeating the charge.',
    ],
    relatedProblemSlugs: ['payment-ledger', 'ticket-booking', 'webhook-relay'],
  },
  {
    id: 'faq-websocket-vs-poll',
    category: 'Building Blocks',
    question: 'Why use WebSockets instead of normal HTTP requests for Chat or Live Scores?',
    shortAnswer:
      'With normal HTTP polling, a client must keep asking "anything new?" every second — wasting 99% empty replies. A WebSocket holds one live two-way pipe open so the server pushes updates the instant something happens.',
    analogy:
      'Polling is checking your mailbox every 10 seconds to see if a letter arrived. A WebSocket is keeping a phone call open so you hear news immediately.',
    details: [
      'Because WebSockets stay open on a specific server pod, use Redis to remember which server each connected user is sitting on.',
      'If only the server sends updates (like a live scoreboard), SSE (Server-Sent Events) is an even simpler alternative.',
    ],
    relatedProblemSlugs: ['chat-system', 'live-scoreboard', 'stock-ticker'],
  },
  {
    id: 'faq-jargon-numbers',
    category: 'Getting Started',
    question: 'What do DAU, QPS/RPS, and p99 actually mean in simple terms?',
    shortAnswer:
      'DAU = unique daily users. QPS/RPS = requests per second hitting your servers. p99 = how long the slowest 1 out of 100 requests takes (so hidden lag cannot hide behind a nice average).',
    analogy:
      'Think of a coffee shop: DAU = total customers today, RPS = people walking in each second during rush hour, p99 = the longest wait experienced by the unlucky 1% of orders.',
    details: [
      'Rough scale intuition: ~100 RPS is easy for 1 server; ~10,000+ RPS calls for multiple servers + Load Balancer + Cache.',
      'You never need exact math — rough rounding (like 86,400 sec/day ≈ 100,000 sec/day) is what interviewers expect.',
    ],
    relatedProblemSlugs: ['url-shortener', 'rate-limiter'],
  },
];

export function getCommonQuestionsForProblem(problem: SystemDesignProblem): CommonQuestion[] {
  return COMMON_QUESTIONS.filter((q) =>
    q.relatedProblemSlugs?.includes(problem.slug)
  );
}

import type { ComponentType } from '@/lib/grading/types';

export interface GlossaryEntry {
  term: string;
  match: string[]; // case-insensitive surface forms
  plain: string;
  analogy: string;
  whenToUse: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'QPS / RPS',
    match: ['QPS', 'RPS'],
    plain: 'Queries (or Requests) Per Second — how many people click or load something every single second.',
    analogy: 'Like counting how many customers walk through a coffee shop door each second.',
    whenToUse: 'Use it to tell if one computer is enough (hundreds/sec) or if you need many servers (tens of thousands/sec).',
  },
  {
    term: 'p99 Latency',
    match: ['p99'],
    plain: 'The speed experienced by 99 out of 100 requests (so it catches the slowest unlucky 1%, not just the average).',
    analogy: 'If 99 coffee orders take 2 minutes and 1 takes 20 minutes, the average looks fine — p99 catches that 20-minute wait.',
    whenToUse: 'Always check p99 for user-facing apps because slow tail waits make a site feel broken.',
  },
  {
    term: 'SLA',
    match: ['SLA', 'SLAs'],
    plain: 'Service Level Agreement — the promise your system makes for speed or uptime (like "loads in under 100ms").',
    analogy: 'A pizza chain promising "delivered in 30 minutes or less."',
    whenToUse: 'Use it as the finish line that tells you when your design is fast and reliable enough.',
  },
  {
    term: 'DAU',
    match: ['DAU'],
    plain: 'Daily Active Users — how many unique people use your app on a normal day.',
    analogy: 'How many different guests visit your store between opening and closing.',
    whenToUse: 'Multiply DAU by average actions per user to estimate daily traffic.',
  },
  {
    term: 'Cache',
    match: ['cache', 'caching', 'Cache-Aside', 'Redis'],
    plain: 'Super-fast temporary memory (like Redis) that remembers answers you already looked up so you do not ask the slow database again.',
    analogy: 'Keeping your 10 most-used sticky notes right on your desk instead of walking to the basement filing cabinet every time.',
    whenToUse: 'When many people ask for the exact same data over and over.',
  },
  {
    term: 'TTL',
    match: ['TTL'],
    plain: 'Time To Live — an expiration timer telling a cache or lock when to automatically forget old data.',
    analogy: 'A "best before" date on milk so nothing stale stays in the fridge forever.',
    whenToUse: 'On cached items, temporary seat holds, login tokens, and online status flags.',
  },
  {
    term: 'LRU Eviction',
    match: ['LRU'],
    plain: 'Least Recently Used — when memory fills up, throw away the item nobody has touched in the longest time.',
    analogy: 'Clearing space on a small bookshelf by donating the book you have not opened in years.',
    whenToUse: 'Almost always the safest default rule for keeping a cache from running out of RAM.',
  },
  {
    term: 'Load Balancer',
    match: ['load balancer', 'Load Balancer'],
    plain: 'A traffic director that sits in front of multiple identical servers and spreads visitors evenly so no single server gets crushed.',
    analogy: 'A restaurant host sending each new group to whichever waiter has the fewest tables.',
    whenToUse: 'Any time your app has more than ~1 server or needs to stay online if one machine crashes.',
  },
  {
    term: 'API Gateway',
    match: ['API Gateway', 'api gateway'],
    plain: 'The main front door of your backend that checks login badges, blocks spammers, and directs requests to the right service.',
    analogy: 'An airport security checkpoint before travelers walk to their gates.',
    whenToUse: 'When you have multiple backend services or want one central spot for auth and throttling.',
  },
  {
    term: 'Rate Limiter',
    match: ['rate limiter', 'rate limiting', 'HTTP 429'],
    plain: 'A safety guard that caps how many requests one user or bot can send per minute (replying "429 Slow Down" if they go over).',
    analogy: 'A nightclub bouncer clicking a counter so the room never overcrowds.',
    whenToUse: 'On public APIs, login forms, and flash sales to stop bots or accidental traffic loops.',
  },
  {
    term: 'CDN',
    match: ['CDN'],
    plain: 'Content Delivery Network — servers scattered all around the world storing copies of images, videos, and static pages close to users.',
    analogy: 'Keeping popular snacks in neighborhood convenience stores instead of shipping every bag from one factory across the ocean.',
    whenToUse: 'Whenever you serve images, videos, CSS, JS, or public pages to people in different cities/countries.',
  },
  {
    term: 'Message Queue',
    match: ['message queue', 'Message Queue', 'Kafka', 'RabbitMQ'],
    plain: 'A waiting list that lets one server drop off slow work and move on immediately while background workers handle it safely.',
    analogy: 'A restaurant kitchen ticket rail: the waiter clips the order ticket and immediately greets the next table.',
    whenToUse: 'For sending emails, resizing videos, analytics, notifications, or any slow task users should not wait on.',
  },
  {
    term: 'DLQ',
    match: ['DLQ', 'Dead Letter Queue'],
    plain: 'Dead Letter Queue — a side bin where failed background tasks go after retrying a few times so they do not clog up the main line.',
    analogy: 'An "Undeliverable Mail" basket at the post office for envelopes with a typo in the address.',
    whenToUse: 'Always pair with retry queues so one broken job cannot stall every other job.',
  },
  {
    term: 'Sharding',
    match: ['shard', 'sharded', 'sharding', 'partitioning'],
    plain: 'Splitting one giant database into several smaller databases, each holding a slice of the users or records.',
    analogy: 'Splitting one giant A–Z phonebook into four smaller binders (A–F, G–M, N–S, T–Z) so four librarians can work at once.',
    whenToUse: 'When one database runs out of disk space or cannot keep up with write traffic.',
  },
  {
    term: 'Read Replica',
    match: ['read replica', 'read replicas', 'Read Replicas'],
    plain: 'Read-only copies of your main database that handle lookup traffic while the main database focuses on saving new edits.',
    analogy: 'Photocopying a master menu so 50 diners can read it at once while the chef edits the original.',
    whenToUse: 'When way more people are reading data than writing new data.',
  },
  {
    term: 'ACID Transactions',
    match: ['ACID'],
    plain: 'A strict safety guarantee that a multi-step database change either happens ALL at once or NOT at all — never half-finished.',
    analogy: 'Moving $50 from Savings to Checking: money must never disappear from one without arriving in the other.',
    whenToUse: 'Payments, ticket bookings, inventory counts, and anything involving money or strict ownership.',
  },
  {
    term: 'Idempotency',
    match: ['idempotent', 'idempotency', 'Idempotency-Key'],
    plain: 'Making sure that accidentally clicking/retrying the exact same action twice only produces ONE result (never charging twice).',
    analogy: 'An elevator "Floor 5" button — pressing it 10 times still only takes you to Floor 5 once.',
    whenToUse: 'Payments, bookings, emails, webhooks, and any retryable write API.',
  },
  {
    term: 'WebSocket',
    match: ['WebSocket', 'WebSockets', 'WSS'],
    plain: 'A live two-way open connection between browser and server so updates appear instantly without refreshing the page.',
    analogy: 'A phone call (always open, both sides talk anytime) instead of mailing letters back and forth.',
    whenToUse: 'Chat apps, live sports scores, multiplayer games, and collaborative docs.',
  },
  {
    term: 'Fan-Out',
    match: ['fan-out', 'Fan-Out'],
    plain: 'Taking 1 new event (like a post) and copying/delivering it out to many recipients (like 10,000 followers).',
    analogy: 'One radio tower broadcasting a single song to thousands of cars simultaneously.',
    whenToUse: 'Social media feeds, live scoreboards, and group notifications.',
  },
  {
    term: 'Consistent Hashing',
    match: ['consistent hashing', 'Consistent Hashing'],
    plain: 'A clever way to assign data to servers so when you add or remove a server, almost all data stays right where it is.',
    analogy: 'Seats around a circular dinner table: if one new chair squeezes in, only its neighbors shift slightly.',
    whenToUse: 'Caches, sharded databases, and distributed key-value stores.',
  },
  {
    term: 'Token Bucket',
    match: ['token bucket', 'Token Bucket'],
    plain: 'A rate-limiting rule where a bucket refills tokens steadily and every request spends 1 token — allowing short bursts smoothly.',
    analogy: 'An arcade coin pouch that gains 1 coin per second up to 10 coins max.',
    whenToUse: 'Public APIs where occasional quick bursts from real humans should still pass.',
  },
  {
    term: 'Sliding Window',
    match: ['sliding window', 'Sliding Window'],
    plain: 'A smooth rate limiter that counts requests over the last rolling 60 seconds instead of resetting harshly on the clock minute.',
    analogy: 'Checking how many coffees you drank in the past 24 hours rather than resetting at midnight.',
    whenToUse: 'When you want to stop sneaky double-limit bursts right at 11:59 / 12:00.',
  },
  {
    term: 'Object Storage',
    match: ['Object Storage', 'S3'],
    plain: 'Cheap, nearly bottomless cloud storage built for big files (photos, videos, PDFs, backups) instead of small database rows.',
    analogy: 'A giant labeled warehouse for boxes, separate from your small office desk filing drawer.',
    whenToUse: 'Any images, audio, videos, backups, or large uploads.',
  },
  {
    term: 'SQL vs NoSQL',
    match: ['NoSQL', 'SQL'],
    plain: 'SQL stores structured tables with strict rules and strong correctness. NoSQL stores flexible documents or huge key-value logs that scale horizontally easily.',
    analogy: 'SQL is a strict accounting ledger; NoSQL is a massive wall of labeled folders.',
    whenToUse: 'Pick SQL for money/bookings/relations. Pick NoSQL for massive timelines, logs, chats, or simple lookups.',
  },
  {
    term: 'Base62',
    match: ['Base62'],
    plain: 'A compact alphabet using 62 characters (0–9, a–z, A–Z) to turn huge numbers into tiny 7-character link codes.',
    analogy: 'Writing a big number like 3,500,000,000,000 as a short license plate like "a8K2z9Q".',
    whenToUse: 'URL shorteners, invite codes, and short shareable IDs.',
  },
  {
    term: 'Snowflake ID',
    match: ['Snowflake'],
    plain: 'A 64-bit unique ID built from timestamp + server number + counter so millions of servers invent unique, sortable IDs with zero collisions.',
    analogy: 'A ticket stamped with "Date + Machine #3 + Ticket #42" so no two machines ever print the same ticket.',
    whenToUse: 'Posts, chat messages, and orders across many servers.',
  },
  {
    term: 'Eventual Consistency',
    match: ['eventual consistency', 'Eventual Consistency', 'eventually consistent'],
    plain: 'A harmless tiny delay (1–5 seconds) before every user sees a brand-new update — in exchange for way faster speed.',
    analogy: 'When your friend posts a photo, it might show up on your phone 2 seconds after theirs — totally fine!',
    whenToUse: 'Likes, social feeds, analytics, and comments (NOT bank balances!).',
  },
  {
    term: 'Strong Consistency',
    match: ['strong consistency', 'Strong Consistency', 'linearizable'],
    plain: 'Guaranteeing every user sees the exact same latest truth immediately, no stale reads allowed.',
    analogy: 'An ATM checking your real bank vault before handing over cash.',
    whenToUse: 'Payments, ticket seat holds, inventory counts, and locks.',
  },
  {
    term: 'Single Point of Failure',
    match: ['SPOF', 'single point of failure'],
    plain: 'Any single machine whose crash brings the entire website down.',
    analogy: 'A bridge held up by just one wooden pillar.',
    whenToUse: 'Spot these first and add backups, replicas, or a load balancer.',
  },
  {
    term: 'Heartbeat',
    match: ['heartbeat', 'heartbeats'],
    plain: 'A tiny periodic "I am still alive!" ping sent every few seconds so the system notices quickly if a user or server disconnects.',
    analogy: 'Checking in on a walkie-talkie every 30 seconds during a hike.',
    whenToUse: 'Online/offline status indicators, WebSocket connections, and cluster health checks.',
  },
  {
    term: 'Circuit Breaker',
    match: ['circuit breaker', 'Circuit Breaker'],
    plain: 'An automatic cutoff switch that stops calling a broken slow service briefly so it can recover instead of slowing everyone down.',
    analogy: 'A home breaker tripping during a surge so the whole house does not catch fire.',
    whenToUse: 'Microservices calling external APIs or flaky downstream teams.',
  },
  {
    term: 'Bloom Filter',
    match: ['Bloom filter', 'Bloom Filter', 'Bloom'],
    plain: 'A super-tiny memory checklist that tells you instantly "definitely NOT seen yet" or "maybe seen before."',
    analogy: 'A pocket checklist saving you from opening a giant dusty encyclopedia for words that are not inside.',
    whenToUse: 'Web crawlers and databases avoiding useless disk checks.',
  },
  {
    term: 'OT / CRDT',
    match: ['CRDT', 'CRDTs', 'OT'],
    plain: 'Clever math algorithms that let two people type in the same document at the exact same millisecond and still end up seeing the exact same text.',
    analogy: 'Two editors scribbling notes on separate copies who follow smart merge rules so nothing disappears.',
    whenToUse: 'Google Docs, Notion, Figma, and offline-first collaborative apps.',
  },
  {
    term: 'Geohash',
    match: ['Geohash', 'geohash'],
    plain: 'Turning a map location (latitude & longitude) into a short grid code so nearby restaurants share the same prefix.',
    analogy: 'Zip codes nested inside bigger zip codes on a map.',
    whenToUse: 'Nearby restaurant search, ride-sharing dispatch, and delivery tracking.',
  },
  {
    term: 'HMAC',
    match: ['HMAC'],
    plain: 'A secret digital signature attached to a webhook message so the receiver can prove it truly came from you and was not tampered with.',
    analogy: 'A wax seal stamp only the real sender knows how to make.',
    whenToUse: 'Outbound webhooks and server-to-server trust verification.',
  },
  {
    term: 'SSRF',
    match: ['SSRF'],
    plain: 'Server-Side Request Forgery — a trick where attackers paste an internal URL hoping your server fetches secret private info for them.',
    analogy: 'Tricking a hotel receptionist into unlocking the staff-only back office by asking for a delivery there.',
    whenToUse: 'Always block private IP ranges inside link scrapers and webhook relays.',
  },
  {
    term: 'Horizontal Scaling',
    match: ['horizontal scaling', 'horizontally scaled', 'horizontally scalable'],
    plain: 'Handling more traffic by adding MORE regular servers side-by-side instead of buying one giant expensive supercomputer.',
    analogy: 'Opening 5 more checkout lanes instead of trying to train one cashier to scan 5× faster.',
    whenToUse: 'Whenever traffic grows past what one machine can handle.',
  },
  {
    term: 'TOCTOU Race',
    match: ['TOCTOU', 'race condition', 'race conditions'],
    plain: 'Two requests checking "is this seat free?" at the exact same millisecond, both hearing "yes!", and both booking it.',
    analogy: 'Two shoppers grabbing the last pair of shoes at once because neither saw the other reach.',
    whenToUse: 'Fix with atomic updates, locks, or database transactions.',
  },
];

export interface ComponentCheatSheet {
  what: string;
  analogy: string;
  useWhen: string;
  avoidConfusion: string;
}

export const COMPONENT_CHEATSHEET: Record<ComponentType, ComponentCheatSheet> = {
  client: {
    what: 'The user’s phone, laptop browser, or app making requests.',
    analogy: 'A customer walking into a store.',
    useWhen: 'Always — every diagram starts with a Client.',
    avoidConfusion: 'Never connect a Client directly to a Database or Cache.',
  },
  dns: {
    what: 'Turns a readable name (sysm.is) into a real server IP address.',
    analogy: 'Your phone’s contacts app looking up a phone number by name.',
    useWhen: 'Routing global visitors to the closest region.',
    avoidConfusion: 'Not a Load Balancer — DNS only gives directions once.',
  },
  cdn: {
    what: 'Caches images, videos, and public pages in cities close to users.',
    analogy: 'Local coffee kiosks across town so you skip driving to HQ.',
    useWhen: 'Serving photos, videos, static sites, or viral public pages.',
    avoidConfusion: 'Unlike Redis (private backend memory), a CDN sits out near users.',
  },
  load_balancer: {
    what: 'Spreads incoming requests evenly across healthy App Servers.',
    analogy: 'A restaurant host sending guests to whichever waiter is free.',
    useWhen: 'Almost every app — prevents a single server from crashing under load.',
    avoidConfusion: 'Spreads traffic evenly; a Rate Limiter blocks abusive traffic.',
  },
  api_gateway: {
    what: 'Central front door checking auth tokens, routing paths, and limits.',
    analogy: 'Airport security before travelers head to their terminal gate.',
    useWhen: 'Multiple services, public APIs, JWT auth, or centralized throttling.',
    avoidConfusion: 'Adds smart rules (auth/routing) on top of plain Load Balancing.',
  },
  rate_limiter: {
    what: 'Caps how many requests one user or bot can send in a time window.',
    analogy: 'A nightclub bouncer keeping the venue from overflowing.',
    useWhen: 'Public APIs, login forms, spam protection, or flash-sale drops.',
    avoidConfusion: 'Returns 429 "Slow down" instead of forwarding to backend servers.',
  },
  app_server: {
    what: 'Runs your actual code (business logic, validation, API routes).',
    analogy: 'The cashier taking orders and checking the rules.',
    useWhen: 'Always — sits safely between Clients/LB and Databases.',
    avoidConfusion: 'Keep it "stateless" (no user data in RAM) so you can add more copies.',
  },
  worker: {
    what: 'Background server chewing through slow jobs pulled from a queue.',
    analogy: 'A chef in the back kitchen cooking tickets off the rail.',
    useWhen: 'Emails, video encoding, fan-out, analytics, or retry loops.',
    avoidConfusion: 'Users never call a Worker directly — it reads from a Queue.',
  },
  sql_db: {
    what: 'Structured table database with strict rules and ACID safety.',
    analogy: 'A careful bank accounting ledger where every row matches up.',
    useWhen: 'Money, orders, bookings, accounts, and strict uniqueness.',
    avoidConfusion: 'Harder to spread across 50 machines than NoSQL — protect it with Cache!',
  },
  nosql_db: {
    what: 'Flexible, easily partitioned database built for huge read/write scale.',
    analogy: 'A massive wall of labeled folders organized by user or chat ID.',
    useWhen: 'Chat history, feeds, logs, IoT, or simple key-value lookups.',
    avoidConfusion: 'Great for huge scale, fewer strict joins/guarantees than SQL.',
  },
  cache: {
    what: 'Blazing-fast in-memory store (Redis) keeping hot data ready in <2ms.',
    analogy: 'Sticky notes right on your desk instead of walking to the basement.',
    useWhen: 'Repeated hot reads, counters, rate limits, sessions, or temp locks.',
    avoidConfusion: 'Memory is temporary — always pair with a durable DB for truth!',
  },
  object_storage: {
    what: 'Cheap, bottomless cloud storage for big files (photos, videos, PDFs).',
    analogy: 'A huge self-storage warehouse for bulky boxes.',
    useWhen: 'Images, videos, backups, logs, or file uploads.',
    avoidConfusion: 'Don’t store photos inside SQL — save the file here, put the link in SQL.',
  },
  search_index: {
    what: 'Inverted text index (Elasticsearch) built for fast keyword/fuzzy search.',
    analogy: 'The index in the back of a textbook pointing straight to page numbers.',
    useWhen: 'Autocomplete, product filters, doc/code search, or log search.',
    avoidConfusion: 'Always a copy — keep canonical data safe in SQL/NoSQL/S3.',
  },
  message_queue: {
    what: 'Durable waiting line (Kafka/RabbitMQ) passing jobs safely between services.',
    analogy: 'A restaurant ticket rail connecting waiters to the kitchen.',
    useWhen: 'Decoupling slow work, smoothing traffic spikes, or fan-out events.',
    avoidConfusion: 'Stores tasks to be processed in order — not for random key lookups like Redis.',
  },
  websocket_server: {
    what: 'Keeps live two-way pipes open for instant real-time pushes.',
    analogy: 'An open phone call instead of mailing letters back and forth.',
    useWhen: 'Chat, live scores, stock tickers, and collaborative doc editing.',
    avoidConfusion: 'Stateful! Each server holds live sockets, so use Redis to know who is where.',
  },
};

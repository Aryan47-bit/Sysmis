import type { ComponentType } from '@/lib/grading/types';

export interface ProtocolTerm {
  id: string;
  name: string;
  shortTag: string;
  oneLiner: string;
  analogy: string;
  howItWorks: string[];
  example?: { label: string; lines: string[] };
  watchOut: string;
}

export interface BlockDeepDive {
  type: ComponentType;
  group: 'Front Door & Traffic' | 'Computers Doing Work' | 'Places to Remember Things' | 'Passing Notes & Live Lines';
  name: string;
  tagline: string;
  what: string;
  analogy: string;
  howItWorks: string[];
  useWhen: string[];
  skipWhen: string;
  beginnerMistake: string;
}

export const THREE_CORE_GOALS = [
  {
    title: 'Stay Fast (Speed)',
    analogy: 'Nobody wants to stand in a 10-minute coffee line.',
    plain:
      'When someone clicks a button or opens a photo, the reply should arrive in a split second — even if 50,000 other people click at the same time.',
  },
  {
    title: 'Stay Online (Reliability)',
    analogy: 'If one barista calls in sick, the cafe still serves coffee.',
    plain:
      'Computers crash, power blinks, and networks hiccup. Good designs avoid relying on just one single machine ("Single Point of Failure").',
  },
  {
    title: 'Stay Accurate (Correctness)',
    analogy: 'A bank must never lose your deposit or charge you twice.',
    plain:
      'Some apps can handle a tiny 2-second delay (like a new like count). Others must be 100% exact instantly (like buying a concert seat or sending money).',
  },
];

export const PROTOCOL_TERMS: ProtocolTerm[] = [
  {
    id: 'http',
    name: 'HTTP',
    shortTag: 'Language of the web',
    oneLiner:
      'The polite question-and-answer format browsers and apps use to talk to servers over the internet.',
    analogy:
      'Like filling out a simple order slip: you write what you want ("GET /menu"), hand it over, and get back a reply stamped with a status number.',
    howItWorks: [
      'Your phone sends a request (e.g., "Please give me the homepage").',
      'The server reads it, does the work, and sends back a response plus a 3-digit status code.',
      '200 means "All good!" • 302 means "Go look at this other link" • 404 means "Could not find it" • 429 means "Whoa, slow down!" • 503 means "Too busy right now".',
    ],
    example: {
      label: 'Example request & reply',
      lines: [
        'Request:  GET /profile/alex',
        'Response: 200 OK  →  { "name": "Alex", "followers": 42 }',
      ],
    },
    watchOut:
      'Plain HTTP sends text openly like a postcard — anyone snooping on public Wi-Fi could read it. That is why real apps use HTTPS/TLS.',
  },
  {
    id: 'tls',
    name: 'HTTPS & TLS',
    shortTag: 'Locked envelope',
    oneLiner:
      'TLS (Transport Layer Security) is the scrambling lock that turns plain HTTP into secure HTTPS so hackers cannot read passwords or card numbers in transit.',
    analogy:
      'HTTP is mailing a postcard anyone can peek at. HTTPS with TLS puts that letter inside a tamper-proof locked safe that only you and the real bank can open.',
    howItWorks: [
      'Before sharing private data, your browser asks the website to show its official ID badge (a digital certificate).',
      'Both sides quickly agree on a secret scrambling code for this visit (the "TLS handshake").',
      'Everything sent afterward looks like total gibberish to anyone listening on the Wi-Fi or network.',
    ],
    watchOut:
      'Unlocking TLS takes a tiny bit of computer work, so websites usually do it once right at the front door (Load Balancer / API Gateway) — called "TLS termination".',
  },
  {
    id: 'ttl',
    name: 'TTL (Time To Live)',
    shortTag: 'Expiry timer',
    oneLiner:
      'A countdown clock attached to saved data telling a system "forget this automatically after X seconds or minutes."',
    analogy:
      'A "Best Before" sticker on milk in your fridge so old stale food never sits around taking up space forever.',
    howItWorks: [
      'When you save an item in a Cache (or hold a concert seat), you also set a TTL like 600 seconds (10 minutes).',
      'While the timer is running, the item is valid and fast to read.',
      'Once the clock hits zero, it deletes itself automatically — forcing a fresh lookup or releasing a seat back to other buyers.',
    ],
    watchOut:
      'Too short a TTL makes the cache forget constantly (slow). Too long a TTL shows outdated info after something changes.',
  },
  {
    id: 'dns',
    name: 'DNS',
    shortTag: 'Internet phonebook',
    oneLiner:
      'Turns human-friendly names like youtube.com into real numeric computer addresses (IP addresses like 142.250.190.78).',
    analogy:
      'Your phone contacts app: you tap "Mom" instead of memorizing her 10-digit phone number.',
    howItWorks: [
      'You type sysm.is into your browser.',
      'Your browser checks its quick local memory; if not there, it asks a nearby DNS server.',
      'DNS hands back the IP address (along with a TTL saying how long to remember it), and your phone connects straight to that server.',
    ],
    watchOut:
      'Because DNS answers are cached with a TTL, switching servers during a move does not update everyone instantaneously.',
  },
  {
    id: 'tcp-udp',
    name: 'TCP vs. UDP',
    shortTag: 'How packets travel',
    oneLiner:
      'Two ways to send tiny pieces ("packets") of data across the internet: TCP guarantees every piece arrives in order; UDP sends fast without waiting to double-check.',
    analogy:
      'TCP is registered mail requiring a signature for every box — reliable, slightly slower. UDP is live radio — super fast, and if one tiny sound blips, you just keep listening live.',
    howItWorks: [
      'Use TCP for websites, logins, bank transfers, file downloads, and chat messages (missing 1 letter ruins the file!).',
      'Use UDP for live video calls, voice rooms, and fast online games (nobody wants to pause a live voice call waiting to re-hear a blip from 2 seconds ago).',
    ],
    watchOut:
      'Most web traffic (HTTP/HTTPS, WebSockets, SQL) rides safely on top of TCP.',
  },
  {
    id: 'api',
    name: 'API & REST',
    shortTag: 'App menu',
    oneLiner:
      'An API is the official list of buttons/requests one program lets another call. REST is the most common simple style using HTTP verbs.',
    analogy:
      'A restaurant menu: you do not walk into the kitchen and cook — you pick items off the menu (API), and the kitchen handles the messy details.',
    howItWorks: [
      'GET = Look something up (e.g., GET /videos/42)',
      'POST = Create something new (e.g., POST /posts)',
      'PUT / PATCH = Edit something existing',
      'DELETE = Remove something',
    ],
    watchOut:
      'Good APIs stay clear and predictable so phones, websites, and partner apps can all use the exact same backend.',
  },
  {
    id: 'json',
    name: 'JSON',
    shortTag: 'Data note card',
    oneLiner:
      'A simple, readable text format using curly braces and labels so different computers (iPhone, Android, Chrome, servers) understand each other.',
    analogy:
      'Like a neat index card with labeled lines: "Name: Maya", "Score: 95", "Online: true".',
    howItWorks: [
      'Servers pack database answers into small JSON text cards.',
      'Your browser or phone reads those exact label names to draw the screen.',
    ],
    example: {
      label: 'Example JSON card',
      lines: [
        '{',
        '  "shortCode": "a8K2z9Q",',
        '  "clicks": 1240,',
        '  "active": true',
        '}',
      ],
    },
    watchOut:
      'JSON is awesome for small text info — never shove huge photos or videos directly inside JSON.',
  },
  {
    id: 'latency-throughput',
    name: 'Latency vs. Throughput',
    shortTag: 'Speed vs. capacity',
    oneLiner:
      'Latency is how long ONE request takes. Throughput is how MANY requests the whole system finishes every second.',
    analogy:
      'On a highway: Latency = how long ONE car takes to cross the bridge. Throughput = how many cars cross per minute (adding 6 lanes boosts throughput even if speed limit stays 60 mph!).',
    howItWorks: [
      'Lower latency feels snappier to an individual user (50ms feels instant; 3 seconds feels frozen).',
      'Higher throughput lets the business serve way more users at once during a big launch.',
    ],
    watchOut:
      'Fixes differ! Caches & CDNs cut latency. Load Balancers, queues, and extra servers raise throughput.',
  },
  {
    id: 'qps-p99',
    name: 'DAU, QPS/RPS & p99',
    shortTag: 'Traffic yardsticks',
    oneLiner:
      'DAU counts daily users. QPS/RPS counts clicks per second. p99 measures the wait time of the slowest 1 out of 100 visits.',
    analogy:
      'In a coffee shop: DAU = unique visitors today, RPS = people walking in per second at 8:30 AM, p99 = how long the unluckiest 1% waited.',
    howItWorks: [
      'Rough gut check: ~100 RPS is easy for 1 server. ~10,000+ RPS needs multiple servers + Load Balancer + Cache.',
      'Why p99 beats average: if 99 orders take 1 minute and 1 order takes 40 minutes, the average looks okay — p99 catches that awful 40-minute wait.',
    ],
    watchOut:
      'In interviews and learning, rough rounded numbers are totally fine — nobody expects exact calculator math.',
  },
  {
    id: 'ws-polling',
    name: 'WebSocket vs. Polling',
    shortTag: 'Live updates',
    oneLiner:
      'Polling means asking "any news yet?" over and over. A WebSocket keeps one live two-way line open so news arrives immediately.',
    analogy:
      'Polling = checking your physical mailbox every 10 seconds. WebSocket = staying on a phone call so you hear your friend the instant they talk.',
    howItWorks: [
      'Use normal HTTP for one-off loads (opening an article, saving settings).',
      'Use WebSockets for live chats, multiplayer games, and collaborative docs.',
    ],
    watchOut:
      'Open WebSockets tie a user to a specific server machine, so use a tiny shared map (Redis) to remember who is connected where.',
  },
];

export const BLOCK_DEEP_DIVES: BlockDeepDive[] = [
  // Front Door & Traffic
  {
    type: 'client',
    group: 'Front Door & Traffic',
    name: 'Client',
    tagline: 'The user’s phone, browser, or app',
    what: 'Any device a real person uses — Chrome on a laptop, an iPhone app, or another company’s program calling your API.',
    analogy: 'A customer walking up to the shop counter.',
    howItWorks: [
      'Turns taps and clicks into HTTP/HTTPS or WebSocket requests.',
      'Receives replies (HTML, JSON, images) and draws them on screen.',
      'Can store tiny harmless caches locally (like remembering a logo image).',
    ],
    useWhen: ['Always — every system design starts with a Client on the left.'],
    skipWhen: 'Never skip it in a full user-facing architecture diagram.',
    beginnerMistake: 'Connecting Client straight to a Database or Redis Cache (huge security & crash risk!).',
  },
  {
    type: 'dns',
    group: 'Front Door & Traffic',
    name: 'DNS',
    tagline: 'Turns names into server addresses',
    what: 'The global lookup service translating friendly domains (sysm.is) into numeric IP addresses so traffic finds your nearest data center.',
    analogy: 'Looking up a restaurant’s street address by name on a map.',
    howItWorks: [
      'Runs right before your browser makes its very first request.',
      'Can send European visitors to Europe servers and US visitors to US servers ("GeoDNS").',
    ],
    useWhen: ['Global apps with data centers in multiple continents.'],
    skipWhen: 'Simple single-region exercises where traffic routing starts at the Load Balancer.',
    beginnerMistake: 'Confusing DNS with a Load Balancer — DNS only gives directions once; it does not balance live clicks per millisecond.',
  },
  {
    type: 'cdn',
    group: 'Front Door & Traffic',
    name: 'CDN',
    tagline: 'Local copies near every user',
    what: 'A worldwide network of helper servers caching images, videos, CSS, and public pages physically close to users.',
    analogy: 'Putting copies of a bestselling book in neighborhood bookstores everywhere instead of mailing every copy from one warehouse.',
    howItWorks: [
      'First user in Tokyo requests a photo → CDN grabs it from your main storage (S3) and saves a copy in Tokyo.',
      'Next 100,000 Tokyo users get that photo in ~25ms straight from Tokyo!',
    ],
    useWhen: ['Images, videos, audio, downloads, and read-heavy public articles/status pages.'],
    skipWhen: 'Private, constantly changing per-user info like bank balances.',
    beginnerMistake: 'Storing private personal data inside a public CDN cache.',
  },
  {
    type: 'load_balancer',
    group: 'Front Door & Traffic',
    name: 'Load Balancer',
    tagline: 'Spreads traffic evenly across servers',
    what: 'A traffic director sitting in front of a team of identical App Servers so no single computer gets overwhelmed.',
    analogy: 'A restaurant host greeting guests and walking each table to whichever waiter is least busy.',
    howItWorks: [
      'Checks which servers are healthy every few seconds ("health checks").',
      'If Server #2 crashes, stops sending traffic there immediately so users never notice!',
      'Often handles TLS/HTTPS decryption at the front door.',
    ],
    useWhen: ['Almost every real app with more than 1 server or uptime goals.'],
    skipWhen: 'Only tiny hobby demos running on a single laptop.',
    beginnerMistake: 'Putting Load Balancers behind App Servers instead of directly in front of them.',
  },
  {
    type: 'api_gateway',
    group: 'Front Door & Traffic',
    name: 'API Gateway',
    tagline: 'Smart security desk at the front door',
    what: 'A smarter front door that handles login checks, routes URLs (/videos vs /users) to the right backend service, and adds rate limits.',
    analogy: 'Airport security checking boarding passes before pointing you to Gate A or Gate B.',
    howItWorks: [
      'Validates user login tokens (JWT) once instead of repeating that code in 20 services.',
      'Forwards clean requests onward and blocks bad ones early.',
    ],
    useWhen: ['Public APIs, multi-service backends, or when centralizing auth + rate limits.'],
    skipWhen: 'Simple single-service apps where a plain Load Balancer is enough.',
    beginnerMistake: 'Treating it like a database — gateways route and guard; they do not store permanent business data.',
  },
  {
    type: 'rate_limiter',
    group: 'Front Door & Traffic',
    name: 'Rate Limiter',
    tagline: 'Blocks bots & sudden floods',
    what: 'Counts requests per user/IP/key and rejects excess traffic with HTTP 429 ("Slow down!") before backend servers drown.',
    analogy: 'A nightclub bouncer clicking a counter so the room never goes over safe capacity.',
    howItWorks: [
      'Tracks a tiny count (e.g., max 100 clicks/min) inside a shared fast memory store like Redis.',
      'Popular fair rules: Token Bucket (allows short natural bursts) and Sliding Window.',
    ],
    useWhen: ['Public APIs, contact/login forms, spam protection, and flash-sale waiting rooms.'],
    skipWhen: 'Internal trusted batch tools with zero burst risk.',
    beginnerMistake: 'Keeping counters inside each server’s private RAM (a user hits 5 servers and gets 5× the limit!).',
  },

  // Computers Doing Work
  {
    type: 'app_server',
    group: 'Computers Doing Work',
    name: 'App Server',
    tagline: 'Runs your actual code & rules',
    what: 'The stateless workhorse servers that validate user requests, run business rules, read caches, and talk to databases.',
    analogy: 'The cashier taking orders, checking prices, and handing over receipts.',
    howItWorks: [
      'Kept "stateless" — meaning it saves zero permanent user data on its own hard drive.',
      'Because every copy is identical, you can go from 2 servers to 200 servers during a busy sale!',
    ],
    useWhen: ['Nearly every system — sits safely between your front door and your data stores.'],
    skipWhen: 'Pure static websites with zero backend logic.',
    beginnerMistake: 'Putting slow multi-second work (like video encoding or bulk emails) directly inside an App Server request.',
  },
  {
    type: 'worker',
    group: 'Computers Doing Work',
    name: 'Worker',
    tagline: 'Quiet helper doing slow background jobs',
    what: 'Background servers that pull tasks out of a Message Queue and process them calmly off the user’s clock.',
    analogy: 'The chef in the back kitchen cooking order tickets off the rail.',
    howItWorks: [
      'Watches a Message Queue continuously for new jobs.',
      'Retries temporary failures (like a slow email server) with exponential backoff.',
      'Moves permanently broken jobs into a Dead Letter Queue (DLQ) so nothing clogs.',
    ],
    useWhen: ['Emails, SMS/Push alerts, image/video processing, social feed fan-out, analytics batching.'],
    skipWhen: 'Instant user-facing lookups where the user must wait for the result right now.',
    beginnerMistake: 'Wiring Clients directly to a Worker — users talk to App Servers, which drop jobs into a Queue for Workers.',
  },

  // Places to Remember Things
  {
    type: 'sql_db',
    group: 'Places to Remember Things',
    name: 'SQL DB',
    tagline: 'Strict, exact filing ledger (PostgreSQL / MySQL)',
    what: 'Structured tables with rows, columns, indexes, and strict all-or-nothing safety rules (ACID transactions).',
    analogy: 'A bank’s official ink accounting ledger where every column must add up cleanly.',
    howItWorks: [
      'Guarantees rules like "no duplicate usernames" and "seat cannot be sold twice."',
      'Reads scale up easily with Read Replicas; massive writes eventually need Sharding.',
    ],
    useWhen: ['Payments, bookings, orders, inventory, user accounts, and structured relations.'],
    skipWhen: 'Saving huge video/image files, or storing billions of simple append-only logs.',
    beginnerMistake: 'Storing raw 10MB photos inside SQL rows or hammering one hot row with 100K updates/sec without a cache/queue.',
  },
  {
    type: 'nosql_db',
    group: 'Places to Remember Things',
    name: 'NoSQL DB',
    tagline: 'Huge scalable folder wall (Cassandra / DynamoDB)',
    what: 'Databases built to spread enormous read/write loads across dozens of servers easily using simple lookup keys.',
    analogy: 'A giant warehouse wall of labeled folders sorted cleanly by User ID or Chat ID.',
    howItWorks: [
      'Trades away complex table joins for blazing horizontal scale and flexible fields.',
      'Perfect when you almost always look up data by one predictable key (like `conversation_id`).',
    ],
    useWhen: ['Chat history, social posts/timelines, shopping carts, metrics, logs, sensor data.'],
    skipWhen: 'Complex financial transfers needing multi-table strict ACID transactions.',
    beginnerMistake: 'Picking NoSQL "because it sounds newer" when SQL handles strict money/booking accuracy much more safely.',
  },
  {
    type: 'cache',
    group: 'Places to Remember Things',
    name: 'Redis Cache',
    tagline: 'Super-fast sticky notes in memory',
    what: 'In-memory key-value storage (~1ms speed) that remembers repeated answers, counts, sessions, and temporary locks.',
    analogy: 'Keeping your 10 most-used sticky notes right on your desk instead of walking to the basement cabinet.',
    howItWorks: [
      'App checks Redis first ("cache hit" = instant!). On a miss, reads the DB once and copies it to Redis with a TTL.',
      'When RAM fills up, smart eviction (LRU) throws away the least-used items automatically.',
    ],
    useWhen: ['Read-heavy hot links/profiles, rate-limit counters, temporary seat holds, online presence, leaderboards.'],
    skipWhen: 'As your ONLY copy of important user data (memory clears if power is lost!).',
    beginnerMistake: 'Forgetting a permanent DB behind it, or forgetting to set a TTL / clear stale data on edits.',
  },
  {
    type: 'object_storage',
    group: 'Places to Remember Things',
    name: 'Object Storage',
    tagline: 'Cheap, bottomless warehouse for files (S3)',
    what: 'Cloud blob storage designed to keep billions of photos, videos, PDFs, backups, and log archives safely and cheaply.',
    analogy: 'A massive labeled self-storage unit for bulky boxes.',
    howItWorks: [
      'Each file gets a unique path/URL stored in your regular database.',
      'Often paired with pre-signed upload URLs and a CDN for fast worldwide downloads.',
    ],
    useWhen: ['Images, videos, audio, user uploads, backups, pastebin text blobs, cold log archives.'],
    skipWhen: 'Small rows you need to search/filter/join rapidly every millisecond.',
    beginnerMistake: 'Running huge photo uploads through App Server memory instead of direct pre-signed uploads.',
  },
  {
    type: 'search_index',
    group: 'Places to Remember Things',
    name: 'Search Index',
    tagline: 'Fast textbook index for keywords (Elasticsearch)',
    what: 'A specialized copy of your text data organized word-by-word (inverted index) for instant fuzzy search, autocomplete, and filters.',
    analogy: 'Flipping to the index at the back of a textbook instead of reading all 800 pages to find "Redis."',
    howItWorks: [
      'Whenever a doc or product is saved in your real DB, a background job updates the Search Index.',
      'Handles typos ("sysem"), ranges ("under $100"), and keyword highlights in milliseconds.',
    ],
    useWhen: ['Product search/filters, autocomplete, code/doc search, log search dashboards.'],
    skipWhen: 'Simple exact-ID lookups (a normal DB index is simpler and faster).',
    beginnerMistake: 'Using a Search Index as your only permanent database — always keep source-of-truth records in SQL/NoSQL/S3.',
  },

  // Passing Notes & Live Lines
  {
    type: 'message_queue',
    group: 'Passing Notes & Live Lines',
    name: 'Message Queue',
    tagline: 'Safe waiting line for async work (Kafka / RabbitMQ)',
    what: 'A durable buffer that stores jobs or events until background Workers are ready to process them.',
    analogy: 'A restaurant kitchen ticket rail connecting busy waiters to cooks.',
    howItWorks: [
      'Producer drops a note into the queue and moves on in ~2ms.',
      'Consumers pull notes at a safe pace — smoothing traffic spikes and surviving restarts.',
    ],
    useWhen: ['Notifications, emails, video transcoding, social fan-out, analytics, payment follow-ups.'],
    skipWhen: 'The user cannot move forward until the exact answer comes back right now.',
    beginnerMistake: 'Expecting a Queue to answer random lookups like "get user #42" — that is a DB/Cache job.',
  },
  {
    type: 'websocket_server',
    group: 'Passing Notes & Live Lines',
    name: 'WebSocket Server',
    tagline: 'Live two-way pipe for instant updates',
    what: 'A specialized server keeping thousands of long-lived connections open so updates push straight to screens immediately.',
    analogy: 'A phone call left open so both sides can speak anytime without re-dialing.',
    howItWorks: [
      'Holds ~50K open sockets per machine.',
      'Pairs with Redis to remember which machine holds which user, and a Queue for offline delivery.',
    ],
    useWhen: ['Chat apps, live sports scoreboards, stock tickers, multiplayer games, Google Docs editing.'],
    skipWhen: 'Normal blogs, settings pages, or shopping catalogs where standard HTTP is simpler.',
    beginnerMistake: 'Forgetting how User A (on Server 1) finds User B (on Server 2) — always add a shared Redis map / Pub-Sub bus!',
  },
];

export const BLOCK_GROUPS: BlockDeepDive['group'][] = [
  'Front Door & Traffic',
  'Computers Doing Work',
  'Places to Remember Things',
  'Passing Notes & Live Lines',
];

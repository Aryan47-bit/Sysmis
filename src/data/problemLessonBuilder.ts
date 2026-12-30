import type { ComponentType, SystemDesignProblem } from '@/lib/grading/types';
import { COMPONENT_CHEATSHEET } from './glossary';
import { COMPONENT_CATALOG_MAP } from '@/lib/componentsCatalog';
import { getBeginnerGuide } from './beginnerGuides';

export interface SimpleEntityCard {
  name: string;
  fields: string;
}

export interface SimpleRequestCard {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'WSS' | 'EVENT';
  title: string;
  endpoint: string;
  plainResult: string;
}

export interface NeededBlockLesson {
  type: ComponentType;
  label: string;
  what: string;
  analogy: string;
  whyThisProblemNeedsIt: string;
}

export interface ProblemLessonPlan {
  slug: string;
  likeApps: string;
  oneSentenceGoal: string;
  everydayAnalogyTitle: string;
  everydayAnalogy: string;
  coreChallenge: string;
  whatUsersDo: string[];
  coreEntities: SimpleEntityCard[];
  simpleRequests: SimpleRequestCard[];
  neededBlocks: NeededBlockLesson[];
  recommendedPaletteTypes: ComponentType[];
  scaleSlider: {
    unfixedLabel: string;
    unfixedSublabel: string;
    overloadedMessage: string;
    fixButtonLabel: string;
    fixType: ComponentType;
    fixExplain: string;
    healthyMessage: string;
  };
}

interface CustomLessonSeed {
  likeApps: string;
  oneSentenceGoal: string;
  coreChallenge: string;
  coreEntities: SimpleEntityCard[];
  simpleRequests: SimpleRequestCard[];
  whyBlock: Partial<Record<ComponentType, string>>;
  fixButtonLabel: string;
  fixExplain: string;
}

const CUSTOM_SEEDS: Record<string, CustomLessonSeed> = {
  'url-shortener': {
    likeApps: 'Bitly, TinyURL',
    oneSentenceGoal: 'Turn a long messy web link into a tiny 7-character link that instantly redirects anyone who clicks it.',
    coreChallenge: '100 people click short links for every 1 person who creates one — so clicking must be lightning fast even when a link goes viral.',
    coreEntities: [
      { name: 'Short Link', fields: 'short code (a8K2z), original long URL, optional expiry date' },
      { name: 'Click Stat (bonus)', fields: 'short code, total clicks, timestamp' },
    ],
    simpleRequests: [
      { method: 'POST', title: 'Shorten a link', endpoint: '/urls', plainResult: 'Send a long URL → get back a tiny link like sysm.is/a8K2z' },
      { method: 'GET', title: 'Open a short link', endpoint: '/a8K2z', plainResult: 'Look up the short code → jump the browser to the original URL' },
    ],
    whyBlock: {
      load_balancer: 'Spreads viral click spikes across multiple URL API servers so one computer never crashes.',
      app_server: 'Runs the logic that invents a unique 7-letter code (Base62) and sends browser redirects.',
      cache: 'Remembers the hottest 20% of links in fast memory so 95% of clicks reply in ~1ms without touching the database.',
      sql_db: 'Saves every link permanently on disk so shortened URLs still work years later after restarts.',
      message_queue: 'Records click counts in the background so analytics never slow down redirects.',
    },
    fixButtonLabel: 'Add a Redis Cache',
    fixExplain: 'Instead of walking to the slow database for the same viral link 100,000 times/sec, Redis answers 95% of clicks instantly from memory!',
  },
  'rate-limiter': {
    likeApps: 'Stripe API limits, Cloudflare',
    oneSentenceGoal: 'Stop bots or buggy apps from flooding your website by capping how many requests each user can send per minute.',
    coreChallenge: 'When you have multiple servers, a sneaky user must NOT be able to bypass the cap just by hitting a different server.',
    coreEntities: [
      { name: 'Rate Rule', fields: 'route, max requests per minute, user tier' },
      { name: 'Request Counter', fields: 'who (user/IP), tokens left, reset timer' },
    ],
    simpleRequests: [
      { method: 'GET', title: 'Check if allowed', endpoint: '/api/*', plainResult: 'Under the limit? Let it through. Over? Reply "429 Slow Down!"' },
      { method: 'PUT', title: 'Update limit rules', endpoint: '/rules', plainResult: 'Raise or lower limits safely without restarting servers' },
    ],
    whyBlock: {
      api_gateway: 'Checks every visitor at the front door BEFORE bad requests waste work on your backend.',
      rate_limiter: 'Runs the counting math (like Token Bucket) and sends back "429 Too Many Requests".',
      cache: 'One shared Redis clipboard so every gateway server sees the exact same request count in <1ms.',
      app_server: 'Your actual product APIs — now peacefully protected from bot bursts.',
      sql_db: 'Stores the official rate-limit rules and quotas permanently.',
    },
    fixButtonLabel: 'Add Gateway + Shared Redis',
    fixExplain: 'Every front door checks the exact same fast Redis counter — blocking bursts immediately with zero wasted backend work!',
  },
  'news-feed': {
    likeApps: 'X (Twitter), Instagram Home',
    oneSentenceGoal: 'Show each user a fast, fresh home feed of posts from the people they follow — even when celebrities have 50 million followers.',
    coreChallenge: 'Building a feed live with giant database joins is way too slow — yet pushing 1 celebrity post into 50 million caches at once freezes writes.',
    coreEntities: [
      { name: 'Post', fields: 'post ID, author, text, photo link, created time' },
      { name: 'Follow Relationship', fields: 'who follows whom' },
      { name: 'Pre-Built Feed List', fields: 'latest ~500 post IDs ready for fast scrolling' },
    ],
    simpleRequests: [
      { method: 'POST', title: 'Publish a post', endpoint: '/posts', plainResult: 'Save the post once → queue background updates for followers' },
      { method: 'GET', title: 'Load home feed', endpoint: '/feed', plainResult: 'Grab the top 20 post IDs from cache + merge any celebrity posts' },
    ],
    whyBlock: {
      load_balancer: 'Distributes feed-scroll traffic across many stateless Feed API servers.',
      app_server: 'Handles publishing new posts and merging cached feeds when someone opens the app.',
      message_queue: 'Lets the author finish posting immediately while background helpers handle follower updates.',
      worker: 'Copies new post IDs into regular followers’ feed caches (and skips 50M-follower celebrities!).',
      cache: 'Stores ready-to-read lists of post IDs so opening the app takes milliseconds.',
      nosql_db: 'Stores huge volumes of posts and follow relationships cleanly across partitions.',
    },
    fixButtonLabel: 'Add Queue + Feed Cache',
    fixExplain: 'Background workers pre-build regular users’ feeds into Redis so opening the app is instant — while skipping mega-celebrities during write!',
  },
  'chat-system': {
    likeApps: 'WhatsApp, Discord, Slack',
    oneSentenceGoal: 'Deliver messages between two people or small groups instantly, keep chat history in order, and catch users up when they come back online.',
    coreChallenge: 'Normal web requests force phones to keep asking "any new message?" every second — wasting battery and crashing servers at millions of users.',
    coreEntities: [
      { name: 'Conversation', fields: 'chat ID, member user IDs' },
      { name: 'Message', fields: 'chat ID, ordered message ID, sender, text, timestamp' },
      { name: 'Online Session', fields: 'user ID → which live server holds their phone socket' },
    ],
    simpleRequests: [
      { method: 'WSS', title: 'Live message pipe', endpoint: '/ws/chat', plainResult: 'Send & receive messages instantly over one open connection' },
      { method: 'GET', title: 'Catch up history', endpoint: '/chats/:id/messages', plainResult: 'Load missed messages after reconnecting offline' },
    ],
    whyBlock: {
      load_balancer: 'Spreads millions of open chat connections evenly across WebSocket servers.',
      websocket_server: 'Keeps a live two-way phone line open with each active user so texts arrive instantly.',
      cache: 'Remembers which WebSocket server your friend is connected to + whether they are online (heartbeat TTL).',
      nosql_db: 'Saves billions of ordered chat messages permanently so nothing is lost.',
      message_queue: 'Passes messages across servers and triggers mobile push alerts if your friend is offline.',
    },
    fixButtonLabel: 'Switch to WebSockets + Redis',
    fixExplain: 'Open two-way WebSocket lines eliminate empty polling, and Redis knows instantly which server holds your friend’s phone!',
  },
  'ticket-booking': {
    likeApps: 'Ticketmaster, BookMyShow',
    oneSentenceGoal: 'Let 100,000 fans rush a concert on-sale while guaranteeing a seat is HELD for 10 minutes and NEVER sold to two people.',
    coreChallenge: 'If two servers read "Seat A1 is free" at the exact same millisecond, both sell Seat A1 to different fans!',
    coreEntities: [
      { name: 'Event & Seat', fields: 'event ID, seat number (A1), status (FREE / HELD / BOOKED)' },
      { name: 'Hold Timer', fields: 'user ID, seat ID, expires in 10 minutes' },
      { name: 'Booking & Payment', fields: 'idempotency key (no double charge!), total price, confirmed seat' },
    ],
    simpleRequests: [
      { method: 'POST', title: 'Hold a seat (10 min)', endpoint: '/holds', plainResult: '1 fan gets the hold; everyone else hears "taken!" right away' },
      { method: 'POST', title: 'Pay & confirm', endpoint: '/bookings/confirm', plainResult: 'Double-check hold inside SQL vault → mark BOOKED permanently' },
    ],
    whyBlock: {
      rate_limiter: 'Acts like a virtual waiting room during 10:00 AM drops so traffic arrives smoothly.',
      load_balancer: 'Distributes fans evenly across healthy Booking API servers.',
      app_server: 'Runs the hold, expiry check, and payment confirmation steps safely.',
      cache: 'Fast temporary seat-hold gate (10-min TTL) rejecting 99,999 losing clicks in <1ms.',
      sql_db: 'Official ACID vault guaranteeing zero double-bookings when converting a hold to paid.',
      message_queue: 'Sends email receipts, PDF tickets, and payment webhooks in the background.',
    },
    fixButtonLabel: 'Add Redis Hold + ACID SQL',
    fixExplain: 'Redis rejects 99,999 losing clicks instantly, and SQL transactions double-check ownership so two fans can NEVER buy Seat A1!',
  },
  pastebin: {
    likeApps: 'Pastebin, GitHub Gist',
    oneSentenceGoal: 'Let people paste big snippets of text or code, get a short share link, and expire old pastes automatically.',
    coreChallenge: 'Big multi-MB text blobs clog up a regular database fast, making indexes and backups crawl.',
    coreEntities: [
      { name: 'Paste Metadata', fields: 'short paste key, language, expiry date, file link' },
      { name: 'Paste Text File', fields: 'the actual raw text saved cheaply in Object Storage' },
    ],
    simpleRequests: [
      { method: 'POST', title: 'Create a paste', endpoint: '/pastes', plainResult: 'Save text file → save metadata → return short share link' },
      { method: 'GET', title: 'View a paste', endpoint: '/pastes/:key', plainResult: 'Check if expired → serve cached or stored text' },
    ],
    whyBlock: {
      load_balancer: 'Spreads reader spikes across Paste API servers.',
      app_server: 'Generates unique keys, checks expiration dates, and fetches paste text.',
      object_storage: 'Stores the bulky raw text cheaply without bloating your database.',
      cache: 'Serves popular recent pastes straight from fast memory.',
      sql_db: 'Tracks the small metadata card (key, syntax language, expiry date).',
    },
    fixButtonLabel: 'Move Blobs to S3 + Add Cache',
    fixExplain: 'Big text lives cheaply in Object Storage, metadata stays tiny in SQL, and Redis keeps popular pastes blazing fast!',
  },
};

function deriveSimpleRequests(problem: SystemDesignProblem): SimpleRequestCard[] {
  const short = problem.shortTitle.toLowerCase();
  const isRealtime = problem.deterministicRules.some(
    (r) => r.check.targetComponent === 'websocket_server'
  );
  if (isRealtime) {
    return [
      {
        method: 'WSS',
        title: `Live ${short} stream`,
        endpoint: `/ws/${problem.slug}`,
        plainResult: problem.functionalRequirements[0] ?? 'Send and receive live updates instantly.',
      },
      {
        method: 'GET',
        title: 'Fetch latest snapshot',
        endpoint: `/v1/${problem.slug}`,
        plainResult: problem.functionalRequirements[1] ?? 'Load current state cleanly when opening or reconnecting.',
      },
    ];
  }
  return [
    {
      method: 'POST',
      title: `Create / submit action`,
      endpoint: `/v1/${problem.slug}`,
      plainResult: problem.functionalRequirements[0] ?? 'Send data to save or trigger work.',
    },
    {
      method: 'GET',
      title: `Read / fetch result`,
      endpoint: `/v1/${problem.slug}/:id`,
      plainResult: problem.functionalRequirements[1] ?? 'Look up the saved result quickly.',
    },
  ];
}

function deriveRecommendedTypes(problem: SystemDesignProblem): ComponentType[] {
  const set = new Set<ComponentType>(['client']);
  for (const r of problem.deterministicRules) {
    if (r.isAntiPattern) continue;
    if (r.check.sourceComponent) set.add(r.check.sourceComponent);
    if (r.check.targetComponent) set.add(r.check.targetComponent);
    if (r.check.sourceComponents?.length) set.add(r.check.sourceComponents[0]);
    if (r.check.targetComponents?.length) set.add(r.check.targetComponents[0]);
  }
  // Ensure clean logical ordering left-to-right for beginners
  const order: ComponentType[] = [
    'client',
    'cdn',
    'rate_limiter',
    'api_gateway',
    'load_balancer',
    'websocket_server',
    'app_server',
    'cache',
    'message_queue',
    'worker',
    'search_index',
    'sql_db',
    'nosql_db',
    'object_storage',
    'dns',
  ];
  return order.filter((t) => set.has(t));
}

function getLikeAppsFallback(problem: SystemDesignProblem): string {
  const m = problem.summary.match(/\((?:like\s+)?([^)]+)\)/i);
  if (m?.[1]) return m[1];
  return problem.shortTitle;
}

export function getProblemLessonPlan(problem: SystemDesignProblem): ProblemLessonPlan {
  const custom = CUSTOM_SEEDS[problem.slug];
  const guide = getBeginnerGuide(problem);
  const recommendedPaletteTypes = deriveRecommendedTypes(problem);

  // Build customized "Basics You Need First" cards excluding 'client' (everyone understands a phone/browser)
  const blockTypes = recommendedPaletteTypes.filter((t) => t !== 'client').slice(0, 5);
  const neededBlocks: NeededBlockLesson[] = blockTypes.map((type) => {
    const meta = COMPONENT_CATALOG_MAP[type];
    const sheet = COMPONENT_CHEATSHEET[type];
    return {
      type,
      label: meta.label,
      what: sheet.what,
      analogy: sheet.analogy,
      whyThisProblemNeedsIt:
        custom?.whyBlock[type] ?? `${sheet.useWhen} Used here to support ${problem.shortTitle}.`,
    };
  });

  // Pick the primary "Fix" block for the interactive traffic slider
  const fixType: ComponentType =
    recommendedPaletteTypes.includes('cache')
      ? 'cache'
      : recommendedPaletteTypes.includes('message_queue')
      ? 'message_queue'
      : recommendedPaletteTypes.includes('cdn')
      ? 'cdn'
      : recommendedPaletteTypes.includes('websocket_server')
      ? 'websocket_server'
      : 'load_balancer';

  const coreEntities: SimpleEntityCard[] = custom?.coreEntities ?? [
    {
      name: `${problem.shortTitle} Record`,
      fields: 'unique ID, owner/user ID, main content or state, created time',
    },
    {
      name: 'User / Caller',
      fields: 'user ID, permissions or settings',
    },
  ];

  const firstBottleneck = problem.visualExplanation.problemOverviewSteps[1];

  return {
    slug: problem.slug,
    likeApps: custom?.likeApps ?? getLikeAppsFallback(problem),
    oneSentenceGoal: custom?.oneSentenceGoal ?? guide.tldr,
    everydayAnalogyTitle: guide.analogyTitle,
    everydayAnalogy: guide.analogy,
    coreChallenge:
      custom?.coreChallenge ??
      (firstBottleneck
        ? firstBottleneck.description
        : `Handling ${problem.scaleMetrics.targetScale} reliably while keeping waits short.`),
    whatUsersDo: problem.functionalRequirements.slice(0, 4),
    coreEntities,
    simpleRequests: custom?.simpleRequests ?? deriveSimpleRequests(problem),
    neededBlocks,
    recommendedPaletteTypes,
    scaleSlider: {
      unfixedLabel: `Simple ${problem.shortTitle}`,
      unfixedSublabel: 'Only 1 server + storage',
      overloadedMessage: `Too much traffic! This simple setup jams and slows down badly.`,
      fixButtonLabel: custom?.fixButtonLabel ?? `Add ${COMPONENT_CATALOG_MAP[fixType].label}`,
      fixType,
      fixExplain:
        custom?.fixExplain ??
        `Adding a ${COMPONENT_CATALOG_MAP[fixType].label} removes the single jammed spot so ${problem.shortTitle} stays fast under load.`,
      healthyMessage: `Smooth & fast! ${COMPONENT_CATALOG_MAP[fixType].label} keeps traffic flowing.`,
    },
  };
}

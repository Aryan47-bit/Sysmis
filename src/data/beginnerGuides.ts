import type { ComponentType, SystemDesignProblem, VisualStep } from '@/lib/grading/types';

export interface BeginnerProblemGuide {
  analogyTitle: string;
  analogy: string;
  tldr: string;
  firstSteps: string[];
}

const HANDCRAFTED_GUIDES: Record<string, BeginnerProblemGuide> = {
  'url-shortener': {
    analogyTitle: 'Think of it like a Coat-Check Ticket Counter',
    analogy:
      'You hand the attendant a big bulky coat (a huge ugly URL) and get back a tiny numbered tag (sysm.is/a8K2). Later, 100 people might ask for that coat for every 1 coat dropped off — so keep the most popular coats right behind the front desk (Cache) instead of running down to the basement storage room (Database) every time!',
    tldr: 'Save long links once, hand back short 7-letter codes, and cache popular links in fast memory so clicking a link feels instant.',
    firstSteps: [
      'Put a Load Balancer between Client and URL API so traffic spreads safely.',
      'Add a Redis Cache right off the URL API for super-fast repeat lookups.',
      'Add a SQL or NoSQL DB to save links permanently (never lose them on restart).',
    ],
  },
  'rate-limiter': {
    analogyTitle: 'Think of it like a Nightclub Bouncer',
    analogy:
      'If 1,000 people try to rush through a door made for 50, everyone gets stuck inside. A Rate Limiter counts how many times each person knocked in the last minute — using one shared clipboard (Redis) so sneaking over to the side door (another server) does not reset your count.',
    tldr: 'Block noisy bots and accidental loops at the front door using a shared counter before they slow down your main app.',
    firstSteps: [
      'Place an API Gateway or Rate Limiter before your App Servers.',
      'Connect Redis Cache to the limiter so all doors share the same count.',
      'Note "Token Bucket" or "HTTP 429" in the Node Inspector.',
    ],
  },
  'news-feed': {
    analogyTitle: 'Think of it like a Morning Newspaper vs. Checking a Celebrity Bulletin Board',
    analogy:
      'For regular friends (300 followers), it is fast to slip their new article straight into each friend’s mailbox (Cache) the moment they post. For a huge pop star (50M followers), stuffing 50 million mailboxes takes forever — so keep their post on one public bulletin board and glance at it when someone opens their feed!',
    tldr: 'Pre-build most people’s home feeds in the background so opening the app is instant, while handling huge celebrities separately.',
    firstSteps: [
      'Drop new posts onto a Message Queue so a Worker builds feeds in the background.',
      'Store pre-built feed ID lists in Redis Cache for instant scrolling.',
      'Save actual posts & follow relationships permanently in a Database.',
    ],
  },
  'chat-system': {
    analogyTitle: 'Think of it like Walkie-Talkies + a Voicemail Box',
    analogy:
      'Instead of calling your friend every 1 second to ask "Got any news?", a WebSocket keeps one live line open so words arrive instantly. If your friend walks into a subway tunnel (offline), a Message Queue + Push Notification holds the note until they reconnect.',
    tldr: 'Keep live connections open for instant chats, remember who is online in Redis, save history permanently, and queue messages for offline phones.',
    firstSteps: [
      'Place a Load Balancer in front of a WebSocket Server fleet.',
      'Connect Redis Cache to track which server each online user is connected to.',
      'Add a Message Queue for offline delivery + NoSQL/SQL DB for chat history.',
    ],
  },
  'ticket-booking': {
    analogyTitle: 'Think of it like Putting Concert Tickets in a 10-Minute Shopping Basket',
    analogy:
      'When 100,000 fans grab the exact same front-row Seat A1 at 10:00 AM, a fast velvet-rope bouncer (Redis temporary lock) lets only 1 person hold it for 10 minutes while everyone else hears "taken!" in 1 millisecond. Then the bank vault (ACID SQL DB) double-checks before charging the card.',
    tldr: 'Use a fast temporary hold timer (Redis) to reject crowds instantly, and a strict database transaction (SQL) so two fans never buy the same seat.',
    firstSteps: [
      'Add a Waiting Room / Rate Limiter or Load Balancer at the entrance.',
      'Connect Redis Cache for fast 10-minute temporary seat holds.',
      'Connect a SQL DB for strict ACID final booking + Queue for payment emails.',
    ],
  },
  pastebin: {
    analogyTitle: 'Think of it like a Public Locker With Sticky-Note Labels',
    analogy:
      'Large text files are bulky boxes — store them in a big cheap warehouse (Object Storage / S3), keep only the tiny index card (label, language, expiry date) in your desk drawer (SQL), and put popular snippets right on the counter (Redis Cache).',
    tldr: 'Store big text files cheaply in S3, metadata in SQL, and cache hot snippets in fast memory with expiration timers.',
    firstSteps: ['Put Object Storage (S3) for paste text.', 'Add Redis Cache for popular links.', 'Add SQL DB for expiry & language metadata.'],
  },
  'kv-cache': {
    analogyTitle: 'Think of it like Your Desk vs. the Basement Filing Cabinet',
    analogy:
      'Walking downstairs to read the same file 100 times wastes your whole day. A Cache keeps your most-used folders on your desk — and when the desk gets full, it puts back the one you have not touched longest (LRU).',
    tldr: 'Wrap a slow database with fast temporary memory that forgets old entries automatically when full.',
    firstSteps: ['Place a Cache Proxy behind a Load Balancer.', 'Connect Redis Cache + backing SQL DB.', 'Tag "LRU" and "TTL" in the Inspector.'],
  },
  'image-hosting': {
    analogyTitle: 'Think of it like Having Local Print Shops Near Every Customer',
    analogy:
      'Let users upload giant photos straight to a big warehouse (S3) using a one-time drop-off pass (pre-signed URL), then keep copies in local kiosks (CDN) around the world so photos load immediately everywhere.',
    tldr: 'Keep heavy image files off your main app server using direct S3 uploads and a global CDN.',
    firstSteps: ['Wire Load Balancer -> Media API.', 'Store actual photos in Object Storage (S3).', 'Put a CDN in front to serve images worldwide.'],
  },
  'qr-code-service': {
    analogyTitle: 'Think of it like a Printed Street Sign With a Swappable Destination',
    analogy:
      'Once a restaurant prints a QR sticker on every table, you cannot reprint it. So the QR points to your short redirect link — letting the owner swap the menu URL anytime without changing the sticker!',
    tldr: 'Save the QR picture once on a CDN, and redirect scans via a cached short link so destinations stay editable.',
    firstSteps: ['Add Redis Cache for fast redirects.', 'Store editable target URLs in SQL DB.', 'Serve static QR images from CDN.'],
  },
  'blog-cms': {
    analogyTitle: 'Think of it like Printing Magazines vs. Writing Every Copy by Hand',
    analogy:
      'An author writes an article once, yet millions of readers open it. Handing out pre-printed copies from local newsstands (CDN) means your origin server barely breaks a sweat.',
    tldr: 'Cache articles right near readers on a CDN and clear the exact page only when an author hits Edit.',
    firstSteps: ['Put a CDN right in front of your API.', 'Add Redis Cache + SQL Read Replicas.', 'Store cover photos in Object Storage.'],
  },
  'feature-flags': {
    analogyTitle: 'Think of it like Light Switches Inside Every Room',
    analogy:
      'Instead of calling headquarters on the phone every single time someone wants to turn on a button, every server downloads a tiny cheat-sheet of switches and checks them locally in a split second.',
    tldr: 'Deliver a tiny JSON rulebook to apps so they toggle features safely even if your dashboard goes down.',
    firstSteps: ['Serve the rule snapshot via CDN + Redis Cache.', 'Keep flag rules & audit history in SQL DB.'],
  },
  'user-profile-service': {
    analogyTitle: 'Think of it like a School Yearbook Kept at the Front Desk',
    analogy:
      'Every app (chat, feed, comments) asks for names and avatars constantly. Keeping active profiles in Redis and photos on a CDN lets apps grab 50 authors in one quick glance instead of 50 separate trips.',
    tldr: 'Cache active user profiles with batch lookup, store canonical accounts in SQL, and keep avatars in S3/CDN.',
    firstSteps: ['Wire Redis Cache for fast batch lookups.', 'Store profiles in SQL DB + avatars in Object Storage.'],
  },
  'webhook-relay': {
    analogyTitle: 'Think of it like a Post Office Dropping Off Mail While You Keep Working',
    analogy:
      'If a customer’s server is slow or asleep, your app should not freeze waiting at their front door. Drop the envelope in a queue, let background postal workers retry later, and seal each letter with a wax stamp (HMAC).',
    tldr: 'Put outbound webhooks on a background queue with retries, dead-letter backup, and signed verification.',
    firstSteps: ['Add an API Gateway + Message Queue.', 'Connect a Delivery Worker for slow retries.', 'Log delivery attempts in SQL DB.'],
  },
  'link-preview': {
    analogyTitle: 'Think of it like Looking Up a Book’s Cover Once for the Whole Library',
    analogy:
      'If 1,000 friends share the exact same news link, do not visit that website 1,000 times! Send one background helper to grab the title & thumbnail safely, save the card in Redis, and reuse it for everyone.',
    tldr: 'Scrape link previews safely in background workers and cache the card in Redis so trending links fetch once.',
    firstSteps: ['Check Redis Cache first.', 'Push uncached URLs to a Message Queue + Scraper Worker.'],
  },
  'bookmark-app': {
    analogyTitle: 'Think of it like a Personal Reading Shelf With a Smart Book Index',
    analogy:
      'Flipping through 10,000 saved pages one by one is slow — a Search Index works like the index at the back of a textbook, jumping straight to every page mentioning "databases."',
    tldr: 'Store saved links neatly in SQL, mirror text to a Search Index for fast keyword lookup, and cache page 1.',
    firstSteps: ['Connect SQL DB for personal bookmarks.', 'Add a Search Index for instant search.', 'Cache top page in Redis.'],
  },
  'email-forwarder': {
    analogyTitle: 'Think of it like a Mail Slot With a Spam Filter',
    analogy:
      'Public contact forms attract spam bots. Put a bouncer (Rate Limiter) at the slot, save every real message safely in a box (SQL), and let a helper mail it out in the background.',
    tldr: 'Rate-limit bots at the edge, save form messages safely, and send emails asynchronously via a queue.',
    firstSteps: ['Put a Rate Limiter at the front.', 'Queue email jobs to a Mail Worker.', 'Persist leads safely in SQL DB.'],
  },
  'hit-counter': {
    analogyTitle: 'Think of it like a Tally Clicker at the Door Instead of Engraving Stone',
    analogy:
      'Updating a formal database row 100,000 times a second causes a huge traffic jam. Click a fast hand tally (Redis INCR) and write the total down in the ledger every 5 seconds instead!',
    tldr: 'Count super-fast in Redis memory and save rolled-up batches to SQL every few seconds.',
    firstSteps: ['Count hits fast in Redis Cache.', 'Add a Flush Worker that saves batches to SQL DB.'],
  },
  'uptime-status-page': {
    analogyTitle: 'Think of it like a Separate Emergency Radio Station',
    analogy:
      'If your main building loses power, the outage alert sign cannot run on the same broken generator! Host status checks separately and cache the page on a CDN so panicked refreshes never crash it.',
    tldr: 'Monitor from separate servers, cache the public status JSON on a CDN, and require 3 failed checks before paging anyone.',
    firstSteps: ['Put a CDN in front for outage spikes.', 'Use Redis for live state + Queue for alerts.'],
  },
  'polling-app': {
    analogyTitle: 'Think of it like Ballot Boxes With One Stamp Per Hand',
    analogy:
      'Recounting every single paper ballot every time someone asks "Who is winning?" wastes time. Keep a running tally board (Redis) and check everyone’s hand stamp (UNIQUE constraint) so nobody votes twice.',
    tldr: 'Block double votes atomically, keep running totals in Redis, and smooth viral vote spikes with a queue.',
    firstSteps: ['Use Redis for instant dedupe + running totals.', 'Save votes durably in SQL DB.'],
  },
  'payment-ledger': {
    analogyTitle: 'Think of it like a Bank Accountant’s Double-Entry Ink Notebook',
    analogy:
      'Banks never erase a number with pencil to write a new balance — every move writes TWO ink lines (-$50 from Alice, +$50 to Bob) that always cancel to zero, with a confirmation code so retrying never charges twice.',
    tldr: 'Never lose or duplicate a penny: use immutable debit/credit records, strict ACID database rules, and retry-safe keys.',
    firstSteps: ['Wire Load Balancer -> Ledger API -> SQL DB.', 'Add a Message Queue + Worker for external payments & reconciliation.'],
  },
};

function getTrackAnalogy(track: SystemDesignProblem['track']): { title: string; analogy: string } {
  switch (track) {
    case 'foundations':
      return {
        title: 'Big Picture: Keeping a Popular Service Fast & Online',
        analogy:
          'Like running a busy coffee shop: spread guests across cashiers (Load Balancer), keep bestsellers on the front counter (Cache), and store supplies safely in the back (Database).',
      };
    case 'caching-storage':
      return {
        title: 'Big Picture: Finding Things Fast in a Giant Library',
        analogy:
          'Like organizing millions of books: use card catalogs and indexes (Search Index / Trie) instead of reading every shelf cover-to-cover, and keep today’s popular picks right by the door (Cache).',
      };
    case 'realtime-scale':
      return {
        title: 'Big Picture: Instant Updates Without Constant Checking',
        analogy:
          'Like a live group conversation instead of texting "anything new?" every second: keep open channels (WebSockets) and pass updates through background helpers (Queues) when crowds get huge.',
      };
    case 'distributed-data':
      return {
        title: 'Big Picture: Keeping Strict Accuracy When Everyone Clicks at Once',
        analogy:
          'Like a bank teller or ticket booth: never guess or double-sell. Use a fast line guard (Redis lock / Rate Limiter) plus an official ink ledger (ACID SQL DB) so totals stay 100% exact.',
      };
    case 'media-infra':
      return {
        title: 'Big Picture: Handling Heavy Files & Slow Tasks Politely',
        analogy:
          'Like shipping heavy furniture: do not carry sofas through the front office (App Server). Put them in a warehouse (S3), hand out copies from nearby depots (CDN), and schedule prep work in the back (Queue + Workers).',
      };
    case 'analytics-ml':
      return {
        title: 'Big Picture: Summarizing Rivers of Live Data Without Drowning',
        analogy:
          'Like tracking highway traffic: collect quick snapshots into a buffer (Kafka), summarize them into neat 1-minute reports (Workers / TSDB), and keep fast live dashboards ready in memory.',
      };
  }
}

export function getBeginnerGuide(problem: SystemDesignProblem): BeginnerProblemGuide {
  const custom = HANDCRAFTED_GUIDES[problem.slug];
  if (custom) return custom;
  const fallback = getTrackAnalogy(problem.track);
  return {
    analogyTitle: fallback.title,
    analogy: fallback.analogy,
    tldr: problem.summary,
    firstSteps: problem.deterministicRules
      .filter((r) => !r.isAntiPattern && r.category !== 'scratchpad' && r.category !== 'data_consistency')
      .slice(0, 3)
      .map((r) => r.failFeedback),
  };
}

/**
 * Translates terse engineering metric badges into friendly human language for Beginner Mode.
 */
export function humanizeMetricsBadge(raw: string, isBottleneckMode: boolean, hasBottleneck: boolean): string {
  if (!raw) return '';
  let text = raw
    .replace(/(\b[A-Za-z]+)\s+p99:\s*/gi, (_, word: string) => `Slowest ${word.toLowerCase()} wait: `)
    .replace(/p99:\s*/gi, 'Slowest wait: ')
    .replace(/\bp99\b/gi, 'wait')
    .replace(/\bQPS:\s*/gi, 'Traffic: ')
    .replace(/\bRPS\b/gi, 'clicks/sec')
    .replace(/CPU:\s*99%|CPU:\s*100%/gi, 'Server maxed out!')
    .replace(/IOPS:\s*100% Saturated/gi, 'Database jammed!')
    .replace(/SPOF:\s*Removed/gi, 'Backup ready')
    .replace(/TOCTOU/gi, 'timing conflict')
    .replace(/WAL/gi, 'change log')
    .replace(/OOM Crash/gi, 'Ran out of memory')
    .replace(/HTTP 503 Timeout/gi, 'Site stops responding')
    .replace(/5xx/gi, 'server errors')
    .replace(/ACID/gi, 'strictly safe')
    .replace(/TTL/gi, 'auto-expiry')
    .replace(/LRU/gi, 'smart memory cleanup');

  if (hasBottleneck && isBottleneckMode && !/maxed|jammed|fail|slow|crash|spike|error|conflict|lost/i.test(text)) {
    text = `${text} (warning)`;
  }
  return text;
}

export interface StepDiffResult {
  newNodeIds: Set<string>;
  newLabels: string[];
  summary: string;
}

/**
 * Computes which component types appeared in `curr` compared to `prev`
 * so VisualExplainer can tag newly added boxes with a "NEW" pill and
 * explain "What just changed?" in plain English.
 */
export function diffVisualSteps(
  prev: VisualStep | null,
  curr: VisualStep,
  mode: 'bottleneck' | 'solution'
): StepDiffResult {
  if (!prev) {
    return {
      newNodeIds: new Set(),
      newLabels: [],
      summary:
        mode === 'bottleneck'
          ? 'Start here: see how the simplest version works before heavy traffic arrives.'
          : 'Starting point: we begin improving the simple setup one piece at a time.',
    };
  }

  const prevTypes = new Map<ComponentType, number>();
  for (const n of prev.nodes) {
    prevTypes.set(n.type, (prevTypes.get(n.type) ?? 0) + 1);
  }

  const newNodeIds = new Set<string>();
  const newLabels: string[] = [];

  for (const n of curr.nodes) {
    const remaining = prevTypes.get(n.type) ?? 0;
    if (remaining > 0) {
      prevTypes.set(n.type, remaining - 1);
    } else {
      newNodeIds.add(n.id);
      newLabels.push(n.label);
    }
  }

  if (newLabels.length > 0) {
    return {
      newNodeIds,
      newLabels,
      summary: `Added ${newLabels.join(' + ')} to take pressure off the busy parts of the diagram.`,
    };
  }

  const newBottlenecks = curr.nodes.filter((n) => n.status === 'bottleneck').map((n) => n.label);
  if (mode === 'bottleneck' && newBottlenecks.length > 0) {
    return {
      newNodeIds,
      newLabels,
      summary: `Traffic or contention hit ${newBottlenecks.join(', ')} — glowing red shows where the app slows down or breaks.`,
    };
  }

  return {
    newNodeIds,
    newLabels,
    summary: 'Existing pieces were upgraded or reorganized to handle heavier load safely.',
  };
}

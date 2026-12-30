import type { LearningTrack, SystemDesignProblem, TrackId } from '@/lib/grading/types';
import { urlShortenerProblem } from './url-shortener';
import { rateLimiterProblem } from './rate-limiter';
import { newsFeedProblem } from './news-feed';
import { chatSystemProblem } from './chat-system';
import { ticketBookingProblem } from './ticket-booking';
import { EASY_PROBLEMS } from './bank-easy';
import { MEDIUM_PROBLEMS_A } from './bank-medium-a';
import { MEDIUM_PROBLEMS_B } from './bank-medium-b';
import { MEDIUM_PROBLEMS_C } from './bank-medium-c';
import { HARD_PROBLEMS } from './bank-hard';

// Assign cohesive global ordering: 1-15 Easy, 16-50 Medium, 51-60 Hard
const orderedCore: SystemDesignProblem[] = [
  { ...urlShortenerProblem, order: 1 },
  { ...rateLimiterProblem, order: 16 },
  { ...newsFeedProblem, order: 17 },
  { ...chatSystemProblem, order: 18 },
  { ...ticketBookingProblem, order: 51 },
];

export const PROBLEMS: SystemDesignProblem[] = [
  ...orderedCore,
  ...EASY_PROBLEMS,
  ...MEDIUM_PROBLEMS_A,
  ...MEDIUM_PROBLEMS_B,
  ...MEDIUM_PROBLEMS_C,
  ...HARD_PROBLEMS,
].sort((a, b) => a.order - b.order);

export const PROBLEMS_BY_SLUG: Record<string, SystemDesignProblem> = PROBLEMS.reduce(
  (acc, problem) => {
    acc[problem.slug] = problem;
    return acc;
  },
  {} as Record<string, SystemDesignProblem>
);

export function getProblemBySlug(slug: string): SystemDesignProblem | undefined {
  return PROBLEMS_BY_SLUG[slug];
}

export const DIFFICULTY_COUNTS = PROBLEMS.reduce(
  (acc, p) => {
    acc[p.difficulty] += 1;
    acc.Total += 1;
    return acc;
  },
  { Easy: 0, Medium: 0, Hard: 0, Total: 0 }
);

function slugsForTrack(trackId: TrackId): string[] {
  return PROBLEMS.filter((p) => p.track === trackId).map((p) => p.slug);
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'foundations',
    title: 'High-Throughput Foundations',
    subtitle: 'Track 01',
    description:
      'Master stateless scaling, caching wrappers, Base62/Snowflake IDs, API gateways, rate limiters, config stores, and append-only brokers.',
    level: 'Beginner → Hard',
    estimatedTime: '6–8 hrs',
    accentGradient: 'from-emerald-500/20 via-indigo-500/10 to-transparent',
    accentHex: '#10B981',
    problemSlugs: slugsForTrack('foundations'),
    keyConcepts: ['Base62 / Snowflake', 'Cache-Aside & TTL', 'Token Bucket Lua', 'Commit Logs'],
  },
  {
    id: 'caching-storage',
    title: 'Storage, Search & Indexing',
    subtitle: 'Track 02',
    description:
      'Design full-text search engines, autocomplete Tries, trigram code search, email mailboxes, faceted catalogs, and Dynamo-style KV rings.',
    level: 'Easy → Hard',
    estimatedTime: '6–8 hrs',
    accentGradient: 'from-sky-500/20 via-indigo-500/10 to-transparent',
    accentHex: '#38BDF8',
    problemSlugs: slugsForTrack('caching-storage'),
    keyConcepts: ['Inverted Index', 'Top-K Trie', 'Trigrams', 'LSM & Quorums'],
  },
  {
    id: 'realtime-scale',
    title: 'Real-Time, Messaging & Social',
    subtitle: 'Track 03',
    description:
      'Solve asymmetric fan-out, stateful WebSocket fleets, live scoreboards, audio rooms, Redis ZSET leaderboards, and collaborative OT/CRDT docs.',
    level: 'Easy → Hard',
    estimatedTime: '7–9 hrs',
    accentGradient: 'from-amber-500/20 via-violet-500/10 to-transparent',
    accentHex: '#F59E0B',
    problemSlugs: slugsForTrack('realtime-scale'),
    keyConcepts: ['Hybrid Fan-Out', 'WebSockets / SFU', 'Redis ZSET', 'OT & CRDTs'],
  },
  {
    id: 'distributed-data',
    title: 'Consistency, Consensus & Payments',
    subtitle: 'Track 04',
    description:
      'Conquer flash-sale locks, coupon caps, double-entry payment ledgers, Raft fencing tokens, audit hash chains, and matching engines.',
    level: 'Medium → Hard',
    estimatedTime: '6–8 hrs',
    accentGradient: 'from-rose-500/20 via-indigo-500/10 to-transparent',
    accentHex: '#EF4444',
    problemSlugs: slugsForTrack('distributed-data'),
    keyConcepts: ['ACID & Locks', 'Double-Entry Ledger', 'Raft Fencing', 'Idempotency'],
  },
  {
    id: 'media-infra',
    title: 'Media, Files & Cloud Infrastructure',
    subtitle: 'Track 05',
    description:
      'Build resumable chunked cloud drives, HLS/DASH video streaming, image resize pipelines, webhooks, crawlers, and distributed job schedulers.',
    level: 'Easy → Medium',
    estimatedTime: '5–7 hrs',
    accentGradient: 'from-violet-500/20 via-cyan-500/10 to-transparent',
    accentHex: '#8B5CF6',
    problemSlugs: slugsForTrack('media-infra'),
    keyConcepts: ['Pre-Signed S3', 'CDN Edge PoPs', 'HLS / ABR DAG', 'SKIP LOCKED'],
  },
  {
    id: 'analytics-ml',
    title: 'Streaming Analytics & Geo Systems',
    subtitle: 'Track 06',
    description:
      'Tackle hit counters, TSDB metrics pipelines, hot/cold log aggregation, ride dispatch, ad billing windows, fraud risk engines, and ETA routing.',
    level: 'Easy → Hard',
    estimatedTime: '6–8 hrs',
    accentGradient: 'from-teal-500/20 via-emerald-500/10 to-transparent',
    accentHex: '#14B8A6',
    problemSlugs: slugsForTrack('analytics-ml'),
    keyConcepts: ['Geohash / H3', 'TSDB Rollups', 'Event-Time Windows', 'CRP Routing'],
  },
];

export const TRACKS_BY_ID: Record<TrackId, LearningTrack> = LEARNING_TRACKS.reduce(
  (acc, track) => {
    acc[track.id] = track;
    return acc;
  },
  {} as Record<TrackId, LearningTrack>
);

export const ALL_CATEGORIES: string[] = Array.from(
  new Set(PROBLEMS.flatMap((p) => p.category))
).sort();

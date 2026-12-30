import type { LearningTrack, SystemDesignProblem, TrackId } from '@/lib/grading/types';
import { urlShortenerProblem } from './url-shortener';
import { rateLimiterProblem } from './rate-limiter';
import { newsFeedProblem } from './news-feed';
import { chatSystemProblem } from './chat-system';
import { ticketBookingProblem } from './ticket-booking';

export const PROBLEMS: SystemDesignProblem[] = [
  urlShortenerProblem,
  rateLimiterProblem,
  newsFeedProblem,
  chatSystemProblem,
  ticketBookingProblem,
];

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

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'foundations',
    title: 'High-Throughput Foundations',
    subtitle: 'Track 01',
    description:
      'Master stateless horizontal scaling, read-through caching, atomic rate limiting, and collision-free key generation for extreme QPS workloads.',
    level: 'Beginner → Intermediate',
    estimatedTime: '2–3 hrs',
    accentGradient: 'from-emerald-500/20 via-indigo-500/10 to-transparent',
    accentHex: '#10B981',
    problemSlugs: ['url-shortener', 'rate-limiter'],
    keyConcepts: ['Base62 / KGS', 'Cache-Aside & TTL', 'Token Bucket Lua', 'Fail-Open Gateways'],
  },
  {
    id: 'realtime-scale',
    title: 'Real-Time & Social Scale',
    subtitle: 'Track 02',
    description:
      'Solve asymmetric fan-out, celebrity hot-keys, stateful WebSocket connection fleets, heartbeat presence tracking, and durable offline delivery.',
    level: 'Intermediate',
    estimatedTime: '3–4 hrs',
    accentGradient: 'from-amber-500/20 via-violet-500/10 to-transparent',
    accentHex: '#F59E0B',
    problemSlugs: ['news-feed', 'chat-system'],
    keyConcepts: ['Hybrid Fan-Out', 'Cursor Pagination', 'Stateful WebSockets', 'Kafka Decoupling'],
  },
  {
    id: 'distributed-data',
    title: 'Strong Consistency & Transactions',
    subtitle: 'Track 03',
    description:
      'Tackle high-contention flash sales with zero double-bookings using distributed TTL locks, ACID pessimistic transactions, and idempotent payments.',
    level: 'Advanced',
    estimatedTime: '2–3 hrs',
    accentGradient: 'from-rose-500/20 via-indigo-500/10 to-transparent',
    accentHex: '#EF4444',
    problemSlugs: ['ticket-booking'],
    keyConcepts: ['SET NX EX Locks', 'ACID Transactions', 'Virtual Waiting Room', 'Idempotency Keys'],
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
);

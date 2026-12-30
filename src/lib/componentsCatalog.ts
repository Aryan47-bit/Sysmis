import type { ComponentCategory, ComponentType } from './grading/types';

export interface ComponentCatalogItem {
  type: ComponentType;
  label: string;
  shortLabel: string;
  category: ComponentCategory;
  defaultSublabel: string;
  description: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  suggestedTags: string[];
}

export interface CategoryMeta {
  id: ComponentCategory;
  label: string;
  description: string;
}

export const COMPONENT_CATEGORIES: CategoryMeta[] = [
  { id: 'edge', label: 'Edge & Entry', description: 'Traffic ingestion, routing, and edge protection' },
  { id: 'compute', label: 'Compute', description: 'Stateless services, APIs, and async processors' },
  { id: 'storage', label: 'Storage & Cache', description: 'Databases, caches, blobs, and search indexes' },
  { id: 'messaging', label: 'Messaging', description: 'Queues, event streams, and real-time gateways' },
];

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  // Edge & Entry
  {
    type: 'client',
    label: 'Client',
    shortLabel: 'Client',
    category: 'edge',
    defaultSublabel: 'Web / Mobile App',
    description: 'End-user browsers, mobile apps, or external API callers',
    accentHex: '#94A3B8',
    bgClass: 'bg-slate-500/15',
    borderClass: 'border-slate-500/35',
    textClass: 'text-slate-300',
    suggestedTags: ['HTTPS', 'Retry w/ Backoff', 'Client Cache', 'WebSocket Client'],
  },
  {
    type: 'dns',
    label: 'DNS',
    shortLabel: 'DNS',
    category: 'edge',
    defaultSublabel: 'Route 53 / GeoDNS',
    description: 'Domain resolution and geo-proximity traffic steering',
    accentHex: '#38BDF8',
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-500/35',
    textClass: 'text-sky-300',
    suggestedTags: ['GeoDNS', 'Anycast', 'TTL 60s', 'Health Checks'],
  },
  {
    type: 'cdn',
    label: 'CDN',
    shortLabel: 'CDN',
    category: 'edge',
    defaultSublabel: 'Edge PoP Cache',
    description: 'Globally distributed cache for static assets and hot edge reads',
    accentHex: '#22D3EE',
    bgClass: 'bg-cyan-500/15',
    borderClass: 'border-cyan-500/35',
    textClass: 'text-cyan-300',
    suggestedTags: ['TTL Cache', 'Edge PoP', 'Static Assets', 'Cache Invalidation'],
  },
  {
    type: 'load_balancer',
    label: 'Load Balancer',
    shortLabel: 'Load Balancer',
    category: 'edge',
    defaultSublabel: 'L4/L7 Balancer',
    description: 'Distributes inbound traffic evenly across healthy compute nodes',
    accentHex: '#6366F1',
    bgClass: 'bg-indigo-500/15',
    borderClass: 'border-indigo-500/35',
    textClass: 'text-indigo-300',
    suggestedTags: ['L7 HTTP', 'Consistent Hashing', 'Least Connections', 'Multi-AZ', 'Health Checks', 'TLS Termination'],
  },
  {
    type: 'api_gateway',
    label: 'API Gateway',
    shortLabel: 'API Gateway',
    category: 'edge',
    defaultSublabel: 'Routing & Auth',
    description: 'Central entry point handling auth, routing, throttling, and metrics',
    accentHex: '#818CF8',
    bgClass: 'bg-indigo-500/15',
    borderClass: 'border-indigo-400/35',
    textClass: 'text-indigo-300',
    suggestedTags: ['JWT Auth', 'Request Routing', 'Rate Limiting', 'Circuit Breaker', '429 Responses', 'API Versioning'],
  },
  {
    type: 'rate_limiter',
    label: 'Rate Limiter',
    shortLabel: 'Rate Limiter',
    category: 'edge',
    defaultSublabel: 'Token / Sliding',
    description: 'Protects downstream services from abusive bursts and overload',
    accentHex: '#F59E0B',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-500/35',
    textClass: 'text-amber-300',
    suggestedTags: ['Token Bucket', 'Sliding Window', 'Leaky Bucket', 'Fail-Open', 'HTTP 429', 'Lua Atomic Script'],
  },

  // Compute
  {
    type: 'app_server',
    label: 'App Server',
    shortLabel: 'App Server',
    category: 'compute',
    defaultSublabel: 'Stateless API Fleet',
    description: 'Horizontally scalable stateless application/service cluster',
    accentHex: '#8B5CF6',
    bgClass: 'bg-violet-500/15',
    borderClass: 'border-violet-500/35',
    textClass: 'text-violet-300',
    suggestedTags: ['Stateless', 'Auto-Scaling', 'Multi-AZ', 'Idempotent', 'Base62 Encoding', 'Circuit Breaker'],
  },
  {
    type: 'worker',
    label: 'Worker',
    shortLabel: 'Worker',
    category: 'compute',
    defaultSublabel: 'Async Consumer',
    description: 'Background service processing queues, fan-out, payments, or retries',
    accentHex: '#A78BFA',
    bgClass: 'bg-purple-500/15',
    borderClass: 'border-purple-500/35',
    textClass: 'text-purple-300',
    suggestedTags: ['Idempotent', 'Retry / DLQ', 'Fan-Out Worker', 'Batch Processing', 'Async Consumer'],
  },

  // Storage & Cache
  {
    type: 'sql_db',
    label: 'SQL DB',
    shortLabel: 'SQL DB',
    category: 'storage',
    defaultSublabel: 'PostgreSQL / ACID',
    description: 'Relational database for strong consistency, joins, and ACID transactions',
    accentHex: '#3B82F6',
    bgClass: 'bg-blue-500/15',
    borderClass: 'border-blue-500/35',
    textClass: 'text-blue-300',
    suggestedTags: ['ACID Transactions', 'Sharded', 'Read Replicas', 'Pessimistic Lock', 'Optimistic Lock', 'B-Tree Index', 'Multi-AZ'],
  },
  {
    type: 'nosql_db',
    label: 'NoSQL DB',
    shortLabel: 'NoSQL DB',
    category: 'storage',
    defaultSublabel: 'Cassandra / DynamoDB',
    description: 'Horizontally partitioned key-value or wide-column store for massive scale',
    accentHex: '#0EA5E9',
    bgClass: 'bg-sky-500/15',
    borderClass: 'border-sky-500/35',
    textClass: 'text-sky-300',
    suggestedTags: ['Sharded', 'Partition Key', 'Eventual Consistency', 'Wide-Column', 'TTL', 'Consistent Hashing'],
  },
  {
    type: 'cache',
    label: 'Redis Cache',
    shortLabel: 'Redis Cache',
    category: 'storage',
    defaultSublabel: 'In-Memory / LRU',
    description: 'Low-latency in-memory store for caching, counters, locks, and sessions',
    accentHex: '#EF4444',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-500/35',
    textClass: 'text-rose-300',
    suggestedTags: ['TTL Cache', 'LRU Eviction', 'Write-Through', 'Cache-Aside', 'Distributed Lock', 'Lua Atomic Script', 'Redis Cluster', 'Pub/Sub'],
  },
  {
    type: 'object_storage',
    label: 'Object Storage',
    shortLabel: 'Object Store',
    category: 'storage',
    defaultSublabel: 'S3 / Blob Store',
    description: 'Durable blob storage for media, backups, and static payloads',
    accentHex: '#10B981',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/35',
    textClass: 'text-emerald-300',
    suggestedTags: ['Pre-signed URL', 'Lifecycle Policy', 'CDN Origin', 'Multi-Region'],
  },
  {
    type: 'search_index',
    label: 'Search Index',
    shortLabel: 'Search Index',
    category: 'storage',
    defaultSublabel: 'Elasticsearch',
    description: 'Inverted index supporting full-text search, autocomplete, and filtering',
    accentHex: '#14B8A6',
    bgClass: 'bg-teal-500/15',
    borderClass: 'border-teal-500/35',
    textClass: 'text-teal-300',
    suggestedTags: ['Inverted Index', 'Sharded', 'Fuzzy Match', 'Near Real-Time'],
  },

  // Messaging
  {
    type: 'message_queue',
    label: 'Message Queue',
    shortLabel: 'Message Queue',
    category: 'messaging',
    defaultSublabel: 'Kafka / RabbitMQ',
    description: 'Durable async log or queue decoupling producers from consumers',
    accentHex: '#F97316',
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-500/35',
    textClass: 'text-orange-300',
    suggestedTags: ['Partitioned', 'Consumer Group', 'At-Least-Once', 'DLQ', 'Backpressure', 'Ordered per Key'],
  },
  {
    type: 'websocket_server',
    label: 'WebSocket Server',
    shortLabel: 'WebSocket',
    category: 'messaging',
    defaultSublabel: 'Stateful Gateway',
    description: 'Maintains persistent bidirectional connections for real-time updates',
    accentHex: '#EC4899',
    bgClass: 'bg-pink-500/15',
    borderClass: 'border-pink-500/35',
    textClass: 'text-pink-300',
    suggestedTags: ['Persistent Conn', 'Heartbeat / Ping', 'Sticky Sessions', 'Session Mapping', 'Horizontal Scale'],
  },
];

export const COMPONENT_CATALOG_MAP: Record<ComponentType, ComponentCatalogItem> =
  COMPONENT_CATALOG.reduce((acc, item) => {
    acc[item.type] = item;
    return acc;
  }, {} as Record<ComponentType, ComponentCatalogItem>);

export const GLOBAL_CONFIG_TAGS: string[] = [
  'Sharded',
  'Read Replicas',
  'TTL Cache',
  'Write-Through',
  'Cache-Aside',
  'Pessimistic Lock',
  'Distributed Lock',
  'Idempotent',
  'Multi-AZ',
  'Consistent Hashing',
  'Token Bucket',
  'Sliding Window',
  'Fan-Out',
  'LRU Eviction',
  'ACID Transactions',
  'DLQ / Retry',
];

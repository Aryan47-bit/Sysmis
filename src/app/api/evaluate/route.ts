import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getProblemBySlug } from '@/data/problems';
import { evaluateDeterministically } from '@/lib/grading/deterministicEngine';
import { enhanceWithLlmIfConfigured } from '@/lib/grading/llmJudge';
import { checkRateLimit } from '@/lib/security/rateLimit';
import type { SystemFlowEdge, SystemFlowNode } from '@/lib/grading/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 100_000;

const ComponentTypeSchema = z.enum([
  'client',
  'dns',
  'cdn',
  'load_balancer',
  'api_gateway',
  'rate_limiter',
  'app_server',
  'worker',
  'sql_db',
  'nosql_db',
  'cache',
  'object_storage',
  'message_queue',
  'websocket_server',
  'search_index',
]);

const EvaluationSchema = z.object({
  problemSlug: z.string().min(1).max(80),
  nodes: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        type: z.string().max(40).optional(),
        position: z
          .object({
            x: z.number().finite(),
            y: z.number().finite(),
          })
          .optional()
          .default({ x: 0, y: 0 }),
        data: z.object({
          componentType: ComponentTypeSchema,
          label: z.string().max(100).optional().default(''),
          sublabel: z.string().max(120).optional(),
          tags: z.array(z.string().max(40)).max(20).optional().default([]),
          notes: z.string().max(2000).optional().default(''),
        }),
      })
    )
    .max(50),
  edges: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        source: z.string().min(1).max(80),
        target: z.string().min(1).max(80),
        label: z.string().max(80).nullable().optional(),
      })
    )
    .max(120),
  scratchpad: z
    .object({
      capacityMath: z.string().max(5000).optional().default(''),
      apiContracts: z.string().max(5000).optional().default(''),
      dataModel: z.string().max(5000).optional().default(''),
    })
    .optional()
    .default({ capacityMath: '', apiContracts: '', dataModel: '' }),
});

export async function POST(request: Request) {
  const rate = await checkRateLimit(request);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many evaluation requests. Please wait a moment and retry.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      }
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large (max 100 KB).' }, { status: 413 });
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: 'Unable to read request body.' }, { status: 400 });
  }
  if (rawText.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large (max 100 KB).' }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = EvaluationSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid evaluation payload.',
        details: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`),
      },
      { status: 400 }
    );
  }

  const { problemSlug, nodes, edges, scratchpad } = parsed.data;
  const problem = getProblemBySlug(problemSlug);
  if (!problem) {
    return NextResponse.json({ error: `Unknown problem slug: ${problemSlug}` }, { status: 404 });
  }

  const safeNodes = nodes as unknown as SystemFlowNode[];
  const safeEdges = edges as unknown as SystemFlowEdge[];

  const deterministicResult = evaluateDeterministically(
    problem,
    safeNodes,
    safeEdges,
    scratchpad
  );

  const finalResult = await enhanceWithLlmIfConfigured(
    problem,
    safeNodes,
    safeEdges,
    scratchpad,
    deterministicResult
  );

  return NextResponse.json(finalResult, {
    status: 200,
    headers: { 'X-RateLimit-Remaining': String(rate.remaining) },
  });
}

import { NextResponse } from 'next/server';
import { getProblemBySlug } from '@/data/problems';
import { evaluateDeterministically } from '@/lib/grading/deterministicEngine';
import { enhanceWithLlmIfConfigured } from '@/lib/grading/llmJudge';
import type { EvaluationRequestPayload } from '@/lib/grading/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<EvaluationRequestPayload>;

    if (!body || typeof body.problemSlug !== 'string') {
      return NextResponse.json(
        { error: 'Missing required field: problemSlug' },
        { status: 400 }
      );
    }

    const problem = getProblemBySlug(body.problemSlug);
    if (!problem) {
      return NextResponse.json(
        { error: `Unknown problem slug: ${body.problemSlug}` },
        { status: 404 }
      );
    }

    const nodes = Array.isArray(body.nodes) ? body.nodes : [];
    const edges = Array.isArray(body.edges) ? body.edges : [];
    const scratchpad = body.scratchpad ?? {
      capacityMath: '',
      apiContracts: '',
      dataModel: '',
    };

    // Always run deterministic engine first (zero-config, sub-15ms fallback & baseline)
    const deterministicResult = evaluateDeterministically(
      problem,
      nodes,
      edges,
      scratchpad
    );

    // Upgrade to Hybrid AI + Rules only if OPENAI_API_KEY or ANTHROPIC_API_KEY is configured and succeeds
    const finalResult = await enhanceWithLlmIfConfigured(
      problem,
      nodes,
      edges,
      scratchpad,
      deterministicResult
    );

    return NextResponse.json(finalResult, { status: 200 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Invalid evaluation payload';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

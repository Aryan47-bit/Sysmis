import { NextResponse } from 'next/server';
import { detectEngineStatus } from '@/lib/grading/llmJudge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(detectEngineStatus(), { status: 200 });
}

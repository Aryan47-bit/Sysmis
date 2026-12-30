import type {
  EngineStatus,
  GradingResult,
  ScratchpadState,
  SystemDesignProblem,
  SystemFlowEdge,
  SystemFlowNode,
} from './types';
import { clamp } from '@/lib/utils';

export function detectEngineStatus(): EngineStatus {
  if (process.env.OPENAI_API_KEY?.trim()) {
    return {
      mode: 'hybrid',
      provider: 'openai',
      label: 'Hybrid AI + Rules Active',
    };
  }
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    return {
      mode: 'hybrid',
      provider: 'anthropic',
      label: 'Hybrid AI + Rules Active',
    };
  }
  return {
    mode: 'deterministic',
    provider: null,
    label: 'Deterministic Engine Active',
  };
}

interface LlmEnhancementResponse {
  scoreDelta?: number;
  summaryFeedback?: string;
  nextStepSuggestion?: string;
  llmNotes?: string[];
}

function buildPrompt(
  problem: SystemDesignProblem,
  nodes: SystemFlowNode[],
  edges: SystemFlowEdge[],
  scratchpad: ScratchpadState,
  baseResult: GradingResult
): string {
  const simplifiedNodes = nodes.map((n) => ({
    id: n.id,
    type: n.data.componentType,
    label: n.data.label,
    tags: n.data.tags,
    notes: n.data.notes,
  }));
  const simplifiedEdges = edges.map((e) => ({
    from: e.source,
    to: e.target,
    label: e.label ?? '',
  }));

  return JSON.stringify({
    task: 'You are a staff-level system design interviewer enriching a deterministic rubric evaluation. Stay anchored to the deterministic score (adjust by at most ±8 points only for nuanced trade-offs evident in node notes or scratchpad). Return strictly JSON with keys: scoreDelta (integer -8..8), summaryFeedback (string, 2 sentences), nextStepSuggestion (string, 1 concise action), llmNotes (array of 2-4 crisp bullet strings highlighting strengths, trade-offs, or subtle edge cases).',
    problem: {
      title: problem.title,
      difficulty: problem.difficulty,
      scaleMetrics: problem.scaleMetrics,
      rubricFocus: problem.llmRubricPrompt,
    },
    submission: {
      nodes: simplifiedNodes,
      edges: simplifiedEdges,
      scratchpad,
    },
    deterministicBaseline: {
      score: baseResult.score,
      tier: baseResult.tier,
      passed: baseResult.passedCriteria.map((c) => c.title),
      missed: baseResult.missedCriteria.map((c) => `${c.title}: ${c.feedback}`),
      antiPatterns: baseResult.antiPatterns.map((a) => `${a.title}: ${a.description}`),
    },
  });
}

function parseJsonSafely(raw: string): LlmEnhancementResponse | null {
  try {
    const cleaned = raw
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');
    return JSON.parse(cleaned) as LlmEnhancementResponse;
  } catch {
    return null;
  }
}

export async function enhanceWithLlmIfConfigured(
  problem: SystemDesignProblem,
  nodes: SystemFlowNode[],
  edges: SystemFlowEdge[],
  scratchpad: ScratchpadState,
  deterministicResult: GradingResult
): Promise<GradingResult> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  if (!openAiKey && !anthropicKey) {
    return deterministicResult;
  }

  const prompt = buildPrompt(problem, nodes, edges, scratchpad, deterministicResult);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    let rawText = '';
    let provider: 'openai' | 'anthropic' = 'openai';

    if (openAiKey) {
      provider = 'openai';
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'You are an expert System Design interviewer. Output valid JSON only matching the requested schema.',
            },
            { role: 'user', content: prompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          ...deterministicResult,
          fallbackReason: `OpenAI API returned HTTP ${resp.status}; returned deterministic evaluation.`,
        };
      }
      const data = await resp.json();
      rawText = data?.choices?.[0]?.message?.content ?? '';
    } else if (anthropicKey) {
      provider = 'anthropic';
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
          max_tokens: 700,
          temperature: 0.2,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        return {
          ...deterministicResult,
          fallbackReason: `Anthropic API returned HTTP ${resp.status}; returned deterministic evaluation.`,
        };
      }
      const data = await resp.json();
      rawText = data?.content?.[0]?.text ?? '';
    }

    const parsed = parseJsonSafely(rawText);
    if (!parsed) {
      return {
        ...deterministicResult,
        fallbackReason: 'LLM returned unparseable output; seamlessly fell back to deterministic rules.',
      };
    }

    const delta =
      typeof parsed.scoreDelta === 'number' && Number.isFinite(parsed.scoreDelta)
        ? clamp(Math.round(parsed.scoreDelta), -8, 8)
        : 0;
    const finalScore = clamp(deterministicResult.score + delta, 0, 100);

    return {
      ...deterministicResult,
      mode: 'hybrid',
      provider,
      score: finalScore,
      summaryFeedback:
        typeof parsed.summaryFeedback === 'string' && parsed.summaryFeedback.trim()
          ? parsed.summaryFeedback.trim()
          : deterministicResult.summaryFeedback,
      nextStepSuggestion:
        typeof parsed.nextStepSuggestion === 'string' && parsed.nextStepSuggestion.trim()
          ? parsed.nextStepSuggestion.trim()
          : deterministicResult.nextStepSuggestion,
      llmNotes: Array.isArray(parsed.llmNotes)
        ? parsed.llmNotes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0).slice(0, 5)
        : undefined,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'LLM request failed';
    return {
      ...deterministicResult,
      fallbackReason: `Fell back to deterministic engine (${message}).`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

import { NextRequest } from 'next/server';
import { GENERATION_OPTIONS, MODEL, OLLAMA_URL } from '../../../lib/chat/config';
import { buildToolAwarePrompt } from '../../../lib/chat/prompt';
import { extractToolCall } from '../../../lib/chat/toolCall';
import { toolRegistry } from '../../../lib/chat/tools';
import { logger } from '../../../lib/tools/logger';

export const runtime = 'nodejs';

interface OllamaGenerateResponse { response?: string; error?: string }

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const started = Date.now();

  let body: { messages?: { role: 'user' | 'system' | 'assistant'; content: string }[]; message?: string } = {};
  try { body = await req.json(); } catch { return jsonError('Invalid JSON body', 400, requestId); }

  // Accept either single message or array of messages (AI SDK chat style)
  const userContent = body.message || body.messages?.filter(m => m.role === 'user').map(m => m.content).join('\n') || '';
  const userMessage = userContent.trim();
  if (!userMessage) return jsonError('message or messages with user content required', 422, requestId);

  logger.info('api.chat.request', { requestId, model: MODEL, len: userMessage.length });

  const prompt = buildToolAwarePrompt(userMessage) + '\n(Respond fully now; streaming disabled.)';

  // Call Ollama single-shot (non-stream) and parse JSON payload.
  let ollamaData: OllamaGenerateResponse;

  try {
    const ollamaRes = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt, stream: false, options: GENERATION_OPTIONS }),
    });

    ollamaData = await ollamaRes.json();
  } catch (e) {
    logger.error('api.chat.ollama_network_failure', { requestId, message: (e as Error).message });
    return jsonError('Upstream LLM network error', 502, requestId);
  }
  if (ollamaData.error || !ollamaData.response) {
    logger.error('api.chat.ollama_response_error', { requestId, error: ollamaData.error });
    return jsonError('Upstream LLM error', 502, requestId);
  }

  const full = ollamaData.response;
  const toolCall = extractToolCall(full) as { tool: string; input: Record<string, unknown> } | null;

  let toolResult: unknown | undefined; let toolError: string | undefined;
  if (toolCall) {
    const toolDef = toolRegistry[toolCall.tool as keyof typeof toolRegistry];
    if (toolDef) {
      const parsed = toolDef.schema.safeParse(toolCall.input);
      if (parsed.success) {
        try { toolResult = await toolDef.run(parsed.data as any); }
        catch (e) { toolError = (e as Error).message || 'tool execution failed'; }
      } else {
        toolError = 'tool input validation failed';
      }
    } else {
      toolError = 'unknown tool requested';
    }
  }

  const reply = full.replace(/TOOL_CALL:(\{.*\})/s, '').trim();

  logger.info('api.chat.complete', { requestId, ms: Date.now() - started, toolCall: !!toolCall });
  return Response.json({ data: { reply, toolCall: toolCall || null, toolResult, toolError }, meta: { requestId, model: MODEL } });
}

function jsonError(message: string, status: number, requestId: string): Response {
  return Response.json({ error: message, meta: { requestId } }, { status });
}

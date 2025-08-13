import { generateText } from 'ai';
import { NextRequest } from 'next/server';
import { createOllama } from 'ollama-ai-provider';
import { AGENT_SYSTEM_PROMPT } from '../../../lib/chat/agent-description';
import { tools } from '../../../lib/chat/tools';
import { logger } from '../../../lib/tools/logger';

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const started = Date.now();

  let body: {
    messages?: { role: 'user' | 'system' | 'assistant'; content: string }[];
    message?: string;
  } = {};

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body', meta: { requestId } }, { status: 400 });
  }

  // Accept either single message or array of messages (AI SDK chat style)
  const userContent =
    body.message ||
    body.messages
      ?.filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join('\n') ||
    '';

  const userMessage = userContent.trim();
  if (!userMessage)
    return Response.json(
      { error: 'message or messages with user content required', meta: { requestId } },
      { status: 422 }
    );

  const modelName = process.env.LLM_MODEL || 'llama3.2:3b';
  const rawOllamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  // Ollama HTTP API lives under /api. Some docs / setups already include it; normalize.
  let ollamaUrl = rawOllamaUrl.replace(/\/$/, '');
  if (!/\/api$/i.test(ollamaUrl)) ollamaUrl += '/api';

  logger.info('api.chat.request', {
    requestId,
    model: modelName,
    ollamaUrl,
    len: userMessage.length
  });

  const ollama = createOllama({
    // Keep in sync with README note about v4 + spec v1 support
    baseURL: ollamaUrl
  });

  // Use generateText from ai-sdk with Ollama
  try {
    const result = await generateText({
      model: ollama(modelName),
      tools,
      // AI SDK v4 supports a system field; fallback by prepending if not.
      system: AGENT_SYSTEM_PROMPT,
      prompt: userMessage,
      temperature: 0.2,
      maxSteps: 5
    });

    logger.info('api.chat.complete', {
      requestId,
      ms: Date.now() - started,
      toolCalls: result.toolCalls?.length || 0
    });

    return Response.json({
      data: {
        reply: result.text,
        toolCalls: result.toolCalls || [],
        toolResults: result.toolResults || []
      },
      meta: { requestId, model: modelName, ollamaUrl }
    });
  } catch (error) {
    const err = error as Error & { cause?: unknown };
    logger.error('api.chat.error', {
      requestId,
      error: err.message,
      name: err.name,
      stack: err.stack?.split('\n').slice(0, 6).join('\n')
    });
    return Response.json(
      {
        error: 'AI SDK error',
        meta: {
          requestId,
          details: err.message,
          name: err.name,
          // expose limited stack only in development for debugging
          stack: process.env.NODE_ENV !== 'production' ? err.stack : undefined
        }
      },
      { status: 500 }
    );
  }
}

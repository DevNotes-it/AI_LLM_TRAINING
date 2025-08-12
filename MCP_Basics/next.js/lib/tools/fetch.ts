import { ToolError } from './errors';
import { logger } from './logger';

interface FetchJsonOptions {
  headers?: Record<string, string>;
  retries?: number;
  retryOn?: number[];
  timeoutMs?: number;
}

const DEFAULT_RETRY_ON = [429, 502, 503, 504];

export async function fetchJson<T = unknown>(url: string, options: FetchJsonOptions = {}): Promise<{ data: T; status: number; headers: Headers }>{
  const { headers = {}, retries = 2, retryOn = DEFAULT_RETRY_ON, timeoutMs = 10_000 } = options;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  let attempt = 0;
  let lastError: unknown;
  while (attempt <= retries) {
    try {
  const started = Date.now();
  logger.debug('fetch.start', { url, attempt });
  const res = await fetch(url, {
        headers: {
          'User-Agent': 'ai-llm-training/1.0 (contact: example@example.com)',
          Accept: 'application/json',
          ...headers,
        },
        signal: controller.signal,
      });
      const text = await res.text();
      let json: any;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = text;
      }
      if (!res.ok) {
        if (retryOn.includes(res.status) && attempt < retries) {
          const retryAfter = parseInt(res.headers.get('retry-after') || '0', 10);
          const backoff = retryAfter > 0 ? retryAfter * 1000 : 300 * 2 ** attempt;
          logger.warn('fetch.retry', { url, status: res.status, attempt, backoff });
          await new Promise(r => setTimeout(r, backoff));
          attempt++;
          continue;
        }
        if (res.status === 429) throw new ToolError('RATE_LIMIT', 'Rate limited by upstream service', 429, json);
        throw new ToolError('UPSTREAM', `Upstream error ${res.status}`, res.status, json);
      }
      clearTimeout(id);
      logger.debug('fetch.success', { url, ms: Date.now() - started, status: res.status });
      return { data: json as T, status: res.status, headers: res.headers };
    } catch (err) {
      if (err instanceof ToolError) throw err;
      lastError = err;
      if (attempt >= retries) {
        clearTimeout(id);
        logger.error('fetch.fail', { url, attempt, message: (err as Error).message });
        throw new ToolError('UPSTREAM', (err as Error).message || 'Fetch failed', 502);
      }
      logger.warn('fetch.errorRetry', { url, attempt, message: (err as Error).message });
      await new Promise(r => setTimeout(r, 300 * 2 ** attempt));
      attempt++;
    }
  }
  clearTimeout(id);
  throw lastError instanceof ToolError ? lastError : new ToolError('UPSTREAM', 'Failed after retries', 502);
}

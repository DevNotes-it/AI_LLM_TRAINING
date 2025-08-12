export interface ToolCallPayload { tool: string; input: Record<string, unknown>; }

export function extractToolCall(full: string): ToolCallPayload | null {
  const match = full.match(/TOOL_CALL:(\{.*\})/s);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]);
    if (parsed && typeof parsed.tool === 'string' && typeof parsed.input === 'object') return parsed;
  } catch {}
  return null;
}

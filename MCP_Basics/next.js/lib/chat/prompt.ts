import { listToolPrompts } from './tools';

// Builds a routing prompt listing current tools from the registry (single source of truth).
export function buildToolAwarePrompt(user: string): string {
  const tools = listToolPrompts();
  return `You are a tool routing assistant. Available tools (auto-generated):\n${tools}\n\n` +
    `Decide whether to call exactly ONE tool. Provide a helpful natural language reply first. ` +
    `If a tool is needed, append on a NEW final line only: TOOL_CALL:{"tool":"name","input":{...}} (valid JSON). ` +
    `If no tool is appropriate, omit TOOL_CALL. Be concise.\n\nUser: ${user}`;
}

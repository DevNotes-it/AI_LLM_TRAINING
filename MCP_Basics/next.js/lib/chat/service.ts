/**
 * Deprecated streaming helper (createChatStream) removed during consolidation.
 * This file is intentionally left as a no-op stub so that any stale imports
 * fail fast at compile-time instead of silently re-introducing streaming.
 *
 * All chat logic now uses a single non-stream POST /api/chat endpoint that
 * returns full model output plus optional tool execution results.
 */

// Export an empty object to keep ES module semantics and avoid unused file removal noise.
export { };


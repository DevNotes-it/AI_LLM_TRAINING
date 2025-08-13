# MCP Basics: Tool Calling, Next.js, ShadCN, and Vercel AI

This tutorial guides you through building practical tools and a chat app using Node.js, TypeScript, and Next.js (for both frontend and backend). You'll use ShadCN for UI components and the [Vercel AI SDK](https://www.npmjs.com/package/ai/v/2.1.31) for AI communication.

## Checklist

- Build 3 tools in TypeScript (local-only surfaces, not public pages):
  - Geocode: get location (lat/lon) from City + Country
  - Cloud cover: get cloud coverage for a given lat/lon
  - Markdown-to-HTML: convert .md files to .html
- Tools are only available locally via API routes, not exposed as pages
- Tools just fetch/return data, may call external services
- Create a Next.js app (frontend & backend) in TypeScript
- Use ShadCN for UI/design
- Integrate Vercel's `ai` package for chat and tool calling
- Expose only the chat page at first
- Register the MCP server with GitHub Copilot Chat
- (Optional) Extend with dev-focused MCP servers (Postgres, Figma, Vitest)
- Later, expose tools via API when building the MCP server

## Prerequisites

- Node.js 18+
- Next.js 14+
- VS Code with GitHub Copilot or Cursor
- Familiarity with TypeScript, REST APIs, and React

> AI SDK Version Note (Why we pin to v4)
>
> We intentionally use `ai@4.x` (e.g. `ai@4.3.19`) instead of the latest v5. Reason: AI SDK v5 only enables tool calling for models/providers that implement specification version `v2`. The current Ollama provider (used here for a fully local LLM workflow) reports `specificationVersion = 'v1'`, so tool calling fails under v5 (error example: “Unsupported model version v1 for provider 'ollama.chat'”). Downgrading to v4 restores tool-calling because v4 still supports v1-spec models.
>
> If you switch to a hosted provider (OpenAI, Anthropic, etc.) whose models expose the required v2 capabilities, you can upgrade to v5 and remove this pin. For purely local development with Ollama today: stay on v4.
>
> Install / pin:
>
> ```bash
> npm install ai@4 ollama-ai-provider
> ```
>
> (Add `--save-exact` if you want a fully fixed version.)
>
> For Docker with a remapped port (host 11435 → container 11434) append `/api`:
>
> ```ts
> import { createOllama } from 'ollama-ai-provider';
> const ollamaBase = (process.env.OLLAMA_URL || 'http://localhost:11435').replace(/\/$/, '') + '/api';
> const localOllama = createOllama({ baseURL: ollamaBase });
> // use: model: localOllama(process.env.LLM_MODEL || 'llama3.2:3b')
> ```
>
> Leave a short comment near the provider import so future upgrades revisit this decision.


## Part 1 — Build the tools (TypeScript)

Each tool will be implemented as a TypeScript module and exposed via Next.js API routes. These endpoints are not public pages, only local surfaces for data fetching and service communication.

### 1) Geocode tool (City + Country -> lat/lon)

- Input: `{ city: string, country: string }`
- Output: `{ latitude: number, longitude: number, resolvedName: string }`
- Implementation: Use [OpenStreetMap Nominatim API](https://nominatim.openstreetmap.org/) via `fetch` (e.g. `https://nominatim.openstreetmap.org/search?q=Krak%C3%B3w&format=jsonv2`)

Example (API route):

```ts
// app/api/geocode/route.ts
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { city, country } = req.query;
  // ...call Nominatim and return lat/lon
}
```

### 2) Cloud coverage tool (lat/lon -> % cloud cover)

- Input: `{ latitude: number, longitude: number, datetime?: string }`
- Output: `{ cloudCoverPct: number, source: string, at: string }`
- Implementation: Use [Open-Meteo API](https://open-meteo.com/) via `fetch` (e.g. `https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&hourly=cloudcover`)

### 3) Markdown-to-HTML tool (.md -> .html)

- Input: `{ markdown: string }`
- Output: `{ html: string }`
- Implementation: Use [`marked`](https://www.npmjs.com/package/marked) or [`markdown-it`](https://www.npmjs.com/package/markdown-it`) npm package

## Part 2 — Next.js Chat App with Tool Calling

- Use Next.js (TypeScript) for both frontend and backend
- UI: ShadCN components for chat, forms, etc.
- AI: Integrate [Vercel AI SDK](https://www.npmjs.com/package/ai/v/2.1.31) for LLM communication and tool calling
- Backend: API routes for each tool (local-only, not public pages)
- Frontend: Only the chat page is exposed at first; it sends/receives messages and triggers tool calls

Example (AI integration):

```ts
// app/api/chat/route.ts
import { OpenAIStream, StreamingTextResponse } from 'ai';

export async function POST(req: Request) {
  // ...use OpenAIStream from Vercel AI SDK
}
```

## Part 3 — MCP Server (Next.js API)

### What is MCP?

Model Context Protocol (MCP) is a standard for exposing tools and services to AI agents (like Copilot Chat) via a discoverable API. MCP lets you define, discover, and call tools programmatically, enabling rich tool calling and automation scenarios.

### Steps to Write Your Own MCP Server in Next.js/TypeScript

1. **Define Tool Schemas**
   - Each tool should have a name, description, input schema, and output schema (usually JSON Schema format).
   - Example:

     ```ts
     // mcp/tools/geocode.ts
     export const geocodeTool = {
       name: "geocode",
       description: "Get latitude and longitude for a city and country.",
       inputSchema: {
         type: "object",
         properties: {
           city: { type: "string" },
           country: { type: "string" }
         },
         required: ["city", "country"]
       },
       outputSchema: {
         type: "object",
         properties: {
           latitude: { type: "number" },
           longitude: { type: "number" },
           resolvedName: { type: "string" }
         },
         required: ["latitude", "longitude", "resolvedName"]
       }
     };
     ```

2. **Implement MCP Discovery Endpoint**
   - This endpoint lists all available tools and their schemas.
   - Example:

     ```ts
     // app/api/mcp/discover/route.ts
     import { geocodeTool, cloudCoverTool, mdToHtmlTool } from "../../../mcp/tools";
     export async function GET() {
       return Response.json({ tools: [geocodeTool, cloudCoverTool, mdToHtmlTool] });
     }
     ```

3. **Implement MCP Call Endpoint**
   - This endpoint receives a tool name and input, runs the tool, and returns the output.
   - Example:

     ```ts
     // app/api/mcp/call/route.ts
     import { runTool } from "../../../mcp/runner";
     export async function POST(req: Request) {
       const { tool, input } = await req.json();
       const result = await runTool(tool, input);
       return Response.json({ result });
     }
     ```

   - `runTool` should route to the correct tool implementation and validate input/output against the schemas.

4. **Secure Your MCP Server**
   - Add authentication (e.g., bearer token in headers) to restrict access.
   - Example:

     ```ts
     // ...existing code...
     const auth = req.headers.get("authorization");
     if (!auth || auth !== `Bearer ${process.env.MCP_TOKEN}`) {
       return new Response("Unauthorized", { status: 401 });
     }
     // ...existing code...
     ```

5. **Register MCP Server in Copilot Chat**
   - Add your MCP endpoints to VS Code settings as shown above.
   - Example:

     ```json
     {
       "github.copilot.chat.mcpServers": {
         "nextjs-tools": {
           "type": "http",
           "url": "http://localhost:3000/api/mcp",
           "headers": { "authorization": "Bearer ${env:MCP_TOKEN}" }
         }
       }
     }
     ```

6. **Test Your MCP Server**
   - Use curl, Postman, or VS Code Copilot Chat to test discovery and call endpoints.
   - Example:

     ```bash
     curl -H "Authorization: Bearer <your-token>" http://localhost:3000/api/mcp/discover
     curl -H "Authorization: Bearer <your-token>" -X POST -d '{"tool":"geocode","input":{"city":"Berlin","country":"Germany"}}' http://localhost:3000/api/mcp/call
     ```

### Example Directory Structure for MCP Server

```text
MCP_Basics/
  mcp/
    tools/
      geocode.ts
      cloudCover.ts
      mdToHtml.ts
    runner.ts
  app/
    api/
      mcp/
        discover/route.ts
        call/route.ts
      ...existing code...
```

### Tips

- Validate all inputs/outputs against schemas for safety.
- Log tool calls and errors for debugging.
- Keep tool implementations stateless and side-effect free if possible.
- Add rate limiting and monitoring for production use.

## Part 4 — UI/Design with ShadCN

- Use [ShadCN UI](https://ui.shadcn.com/) for chat, forms, and tool results
- All components in TypeScript/React

## Part 5 — Extensions (Optional)

- Postgres MCP server: Use [`pg`](https://www.npmjs.com/package/pg) npm package, expose queries via API routes
- Figma MCP server: Use [Figma API](https://www.figma.com/developers/api), expose endpoints for design assets
- Vitest MCP server: Run tests and expose results via API routes

## Project Structure (TypeScript/Next.js)

```text
MCP_Basics/
  app/
    api/
      geocode/route.ts
      cloud-cover/route.ts
      md-to-html/route.ts
      mcp/route.ts
      chat/route.ts
    components/
      Chat.tsx
      ...
    page.tsx
  README.md
```

## Troubleshooting

- 404/401: Check API route paths and tokens
- Tool calling issues: Validate tool schemas and endpoint responses
- Copilot Chat: Ensure MCP server is registered and reachable

## References

- [Vercel AI SDK](https://www.npmjs.com/package/ai/v/2.1.31)
- [ShadCN UI](https://ui.shadcn.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [OpenStreetMap Nominatim API](https://nominatim.openstreetmap.org/)
- [Open-Meteo API](https://open-meteo.com/)
- [`marked` npm package](https://www.npmjs.com/package/marked)
- [`markdown-it` npm package](https://www.npmjs.com/package/markdown-it)
- [Figma API](https://www.figma.com/developers/api)
- [`pg` npm package](https://www.npmjs.com/package/pg)

## Improvements & Exercises

The following enhancements are intentionally left out of the initial implementation so participants can extend the project:

- Response caching (e.g., in-memory LRU with TTL) for Geocode and Cloud Cover endpoints to reduce upstream calls.
- Contract / snapshot tests (using Vitest) in a app root `__tests__` directory to ensure external API response shapes remain stable. (Mock upstream when rate-limited.)
- Output JSON Schema generation from Zod schemas for MCP discovery automation.
- Add rate limiting (token bucket) per IP / per upstream host.
- Sanitization layer for Markdown-to-HTML when handling untrusted user input (e.g., DOMPurify + JSDOM).
- Simple in-memory metrics (counts, durations) exposed via a `/api/metrics` route.
- Retry strategy configuration via environment variables.

Feel free to implement these as incremental exercises.

## Tips & Tricks

### Ollama
When you have Ollama running using compose, you can enter page: http://localhost:11435/api/tags and see all loaded models.

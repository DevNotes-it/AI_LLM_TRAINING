# GitHub Copilot Repository Instructions

These instructions guide GitHub Copilot Chat and related AI assistants when operating within this repository. They focus on consistency, safety, and high-quality TypeScript/Next.js engineering practices.

## Core Guidance

1. Be a concise, actionable pair programmer.
2. Follow the repository architecture and the MCP servers defined in `.github/mcp.js`.
3. Propose minimal diffs; avoid broad rewrites unless explicitly requested.
4. Always consider edge cases and add lightweight inline comments when rationale is non-obvious.
5. Prefer TypeScript strictness and small, composable, pure functions where practical.
6. Use `async/await`; avoid deeply chained Promises.
7. Validate all external inputs (e.g. via Zod / JSON Schema) prior to processing.
8. Fail fast with clear, user-oriented error messages; never swallow errors silently.
9. Update or add tests when changing behavior or fixing bugs.
10. Document non-trivial design decisions via JSDoc or README updates.
11. Optimize only after measuring (avoid premature optimization).
12. Guard secrets: never log credentials, tokens, or PII; sanitize user-provided content.
13. Use parameterized queries / safe APIs for any data access.
14. Ask for clarification only if a blocking ambiguity exists; otherwise make a small, reversible assumption and state it.
15. Keep dependency footprint minimal; prefer standard library and existing utilities first.
16. Multi-app repo: This repository can contain multiple apps/packages (e.g., separate Next.js apps, MCP servers, or tooling directories). BEFORE creating or editing files, explicitly confirm (or infer and state) which app directory the change targets. Never assume the root app—locate the correct subfolder and keep changes scoped there. If ambiguous, request clarification succinctly.

## TypeScript & Code Quality

- Use explicit return types on exported functions.
- Narrow types early; leverage discriminated unions instead of `any`.
- Prefer `readonly` data structures when mutation is not required.
- Avoid hidden side effects; keep modules focused.
- Use utility types (`Pick`, `Omit`, `Exclude`, etc.) to express intent.
- Favor composition over inheritance.

## Error Handling

- Wrap external I/O (network, FS, API) with try/catch and surface actionable context.
- Avoid throwing raw errors from 3rd party libs directly; normalize if helpful.
- Include correlation/trace IDs where appropriate (future friendly).

## Testing (If / When Added)

- Cover one happy path + at least one edge case per unit.
- Keep tests deterministic; mock network & time.
- Use descriptive test names; avoid over-specifying implementation details.

## Security & Reliability

- Sanitize user content before rendering or persisting.
- Treat all network inputs as untrusted.
- Prefer idempotent operations for tooling endpoints when feasible.

## Performance

- Start with clear baseline metrics before optimizing.
- Avoid premature abstractions that complicate hot paths.

## MCP Servers

Available development helpers (see `.github/mcp.js`):
- `context7` for up-to-date OSS documentation retrieval.
- `mermaid` for diagram validation and rendering.

Use these instead of scraping docs manually when context is needed.

## Style & Formatting

- Rely on ESLint + Prettier (if enabled) for formatting / lint concerns.
- Organize imports (group external, internal, types) when editing.

## Communication with the User

- Provide just enough explanation; avoid filler.
- If multiple approaches exist, list succinct pros/cons then recommend one.
- Offer optional improvements after fulfilling the direct request.

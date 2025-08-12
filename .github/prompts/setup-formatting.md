# Prompt: Setup Project Formatting (ESLint + Prettier + VSCode)

Configure / validate a Next.js + TypeScript project for consistent style using ESLint + Prettier. Provide only minimal diffs when something is missing; do not overwrite working config.

## Objectives

1. ESLint integrated with Prettier (Prettier runs as final formatting pass).
2. Deterministic formatting (width 100, single quotes, no trailing commas, LF EOL, semicolons, arrowParens always).
3. Convenient scripts for linting + formatting.
4. Auto-format & organize imports on save in VSCode.
5. Keep configuration future-proof (avoid copying entire example blobs; list required aspects).

## Required Files & Key Expectations

### `.eslintrc.*`

Must extend: `next`, `next/core-web-vitals`, and `plugin:prettier/recommended` (in that general order). Any custom project rules remain; ensure no rule re-enables stylistic concerns handled by Prettier. Disable `@next/next/no-html-link-for-pages` if needed.

### Prettier config (`.prettierrc.*`)

Include (or confirm) the following option values:

- semi: true
- singleQuote: true
- trailingComma: none
- printWidth: 100
- tabWidth: 2
- arrowParens: always
- endOfLine: lf

### Ignore files (`.prettierignore`)

Should at least ignore: build outputs (`.next`, `dist`, `build`), lockfiles you don't want rewritten (`package-lock.json`, `pnpm-lock.yaml`), coverage, logs, node_modules.

### EditorConfig (`.editorconfig`)

Global (root=true) with: UTF-8, LF line endings, final newline, trim trailing whitespace (except in Markdown), 2-space indentation.

### VSCode settings (`.vscode/settings.json`)

Ensure:

- editor.formatOnSave: true
- codeActionsOnSave triggers: source.fixAll.eslint, source.organizeImports (explicit or always)
- eslint.validate includes: javascript, typescript, *react variants, json
- Enforce LF (files.eol = \n)

### `package.json` scripts

Must provide / preserve existing scripts and add if missing:

- format: runs Prettier write over entire repo
- format:check: runs Prettier check
- lint: delegates to `next lint` (already standard)
- typecheck: `tsc --noEmit`

### Dev dependencies

Confirm presence (add if absent):

- eslint
- eslint-config-next
- prettier
- eslint-config-prettier
- eslint-plugin-prettier (only if using plugin:prettier/recommended pattern)

## Actions the Assistant Should Take

1. Inspect existing files; only amend what is missing or conflicting.
2. When adding options to JSON, keep ordering stable and minimal.
3. Avoid reformatting unrelated sections.
4. Provide a concise diff for each changed file.

## Validation Checklist

Run (after any changes):

- `npm run lint` (no unexpected stylistic errors—only real issues)
- `npm run format:check` (should pass after a formatting run)
- Confirm saving a TS/TSX file applies formatting + cleans imports.

## Optional (Do NOT apply unless explicitly requested)

- Husky + lint-staged pre-commit pipeline for `eslint --fix` + `prettier --check`.
- CI workflow (GitHub Actions) running lint, typecheck, format:check.
- Enforce zero warnings: add `"lint": "next lint --max-warnings=0"`.

## Output Rules

If everything already matches: respond with a short confirmation (no diffs). If not, output only minimal diffs needed to reach compliance.

---
Respond by either confirming compliance or proposing precise diffs.

# AGENTS.md

## Overview

- TypeScript MCP server for Phabricator's Conduit API.
- Runtime entrypoint is `src/index.ts`: load config, create `ConduitClient`, register tools, connect stdio transport.
- Tool registration is centralized in `src/tools/index.ts`; each Phabricator app lives in one file under `src/tools/`.

## Commands

- `npm install` runs `prepare`, which runs `npm run build`.
- `npm run build` compiles `src/` to `dist/` with `tsc`.
- `npm run typecheck` runs `tsc --noEmit`.
- `npm run dev` runs `tsx --watch src/index.ts`.
- `npm test` runs `tsx --test src/*.test.ts src/*/*.test.ts`.
- There is no lint script.
- Focused tests are `node:test` files under `src/**/*.test.ts`; run one with `npx tsx --test src/config.test.ts`.

## Testing And Verification

- `tsconfig.json` excludes `src/**/*.test.ts`, so `build` and `typecheck` do not validate test files.
- CI is limited: `.github/workflows/release.yml` runs `npm ci`, `npm run typecheck`, and `npm run build` on pushes to `main` before creating a GitHub release; `.github/workflows/publish.yml` runs `npm ci`, `npm run build`, and `npm publish` when a GitHub release is published. No workflow runs `src/**/*.test.ts` automatically.
- If you change runtime code, at minimum run `npm run typecheck` and any affected `npx tsx --test ...` files after dependencies are installed.

## Config And Runtime

- Config loading lives in `src/config.ts`.
- Runtime auth source order is env first, then `~/.arcrc`.
- Required env vars are `PHABRICATOR_URL` and `PHABRICATOR_API_TOKEN`; `PHABRICATOR_URL` is normalized to remove a trailing slash.

## Tool Conventions

- Follow the existing tool shape: `server.tool(name, description, schema, annotations, async handler)`, with `annotations` based on `READ_ONLY`, `ADDITIVE` or `DESTRUCTIVE` from `src/tools/annotations.ts`.
- Tool names are always prefixed `phabricator_`.
- Use `jsonCoerce()` for object/record/array inputs that MCP clients may send as JSON strings.
- Edit-style tools build Conduit transaction arrays shaped like `{ type: string, value: unknown }[]`.
- Tool responses are returned via `jsonResult(result)` from `src/tools/result.ts` (compact JSON, null/empty properties dropped).

## Docs Sync Rules

- When adding, removing, or changing tools, update all of these together:
- `src/tools/index.ts` for registration.
- `src/tools/availability.ts` for the Conduit methods the tool calls, so it is hidden on instances without them.
- `README.md` for tool tables, examples, and the read-only permission allowlist.
- `docs/index.html` for the static docs site.
- The site (`docs/index.html`) is a single static HTML file served via GitHub Pages. Neither it nor the README gives a tool count: which tools an instance gets depends on the Conduit methods it offers.
- Before opening a pull request, check the change against a real Phabricator as `CONTRIBUTING.md` describes: unit tests cannot see a method, parameter or transaction type that the instance does not accept.

## High-Value Files

- `src/index.ts` - process entrypoint.
- `src/config.ts` - env and `~/.arcrc` config loading.
- `src/client/conduit.ts` - low-level Conduit POST client and `ConduitError` handling.
- `src/tools/*.ts` - MCP tool implementations by Phabricator domain.
- `docs/index.html` - single-file GitHub Pages site.

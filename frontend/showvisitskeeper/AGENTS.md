# Frontend agent guide

This directory is the React frontend of Show Visits Keeper. Before planning or implementing a change, read `openspec/config.yaml` and the specs under `openspec/specs/`.

## Spec-driven workflow

OpenSpec artifacts describe behavior; code implements it.

1. **Propose** — create `openspec/changes/<change-id>/` with:
   - `proposal.md` — why the change is needed, what changes, affected capabilities;
   - `specs/<capability>/spec.md` — delta spec (`## ADDED`, `## MODIFIED`, `## REMOVED`, `## RENAMED Requirements`);
   - `design.md` — only when the approach is non-obvious;
   - `tasks.md` — checkbox plan.
2. **Implement** — work through `tasks.md`, checking boxes as tasks complete.
3. **Archive** — move the change to `openspec/changes/archive/` after tests pass.

If the OpenSpec CLI is installed, prefer it:

```bash
openspec new change <change-id>
openspec status --change <change-id>
openspec validate --all
openspec archive <change-id>
```

Without the CLI, create the same files by hand.

## Artifact formats

### proposal.md

```markdown
# Proposal

## Why

## What Changes

## Capabilities

### New Capabilities
- `<capability-path>`: <what it covers>

### Modified Capabilities
- `<existing-capability-path>`: <which requirement changes>

## Impact
```

### Delta spec

```markdown
# Spec Delta

## Purpose
<!-- only for a new capability -->

## ADDED Requirements

### Requirement: <name>
<observable behavior, SHALL/MUST>

#### Scenario: <name>
- **WHEN** <trigger>
- **THEN** <outcome>
```

`MODIFIED` blocks must repeat the full existing requirement. `REMOVED` needs **Reason** and **Migration**. Scenarios always use exactly four `#`.

### tasks.md

```markdown
# Tasks

## 1. <group>

- [ ] 1.1 <task> — verify with `<command>`
```

## Project conventions

- React 19, Material UI 7, Vite 8, Vitest 5, jsdom, npm.
- Source lives in `src/`: `BackendApiConfig.js` (API base URLs), `util.js` (fetch helpers), `ItemViewUtil.jsx` (display helpers), `GridView.jsx` (DataGrid list), view components (`GoogleSearchBar`, `SelectedItemView`, `VisitView`, etc.).
- Vite config: `vite.config.js` (dev server port 3000, test environment jsdom, setupFiles `./src/setupTests.js`).
- Tests: `src/*.test.jsx` with Vitest + Testing Library; `npm test` runs `vitest run`.
- Backend base URL comes from `VITE_BACKEND_BASE_URL`; production placeholder `MY_APP_BACKEND_BASE_URL` is substituted via `env.sh`.
- The backend API supports `GET` plus `POST`/`PUT`/`DELETE` on `/item/{kind}`; identifiers are UUIDs; JSON is camelCase; item type discriminator is `_type`.
- Write specs and proposals in Russian; keep structural headings and SHALL/MUST in English.

## Verification

Run from `frontend/showvisitskeeper/`:

```bash
npm test
npm run build
```

Validate specs:

```bash
npx -y @fission-ai/openspec@latest validate --all
```

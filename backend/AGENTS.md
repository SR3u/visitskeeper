# Backend agent guide

This directory is the Spring Boot backend of Show Visits Keeper. Before planning or implementing a change, read `openspec/config.yaml` and the specs under `openspec/specs/`.

`openspec.yaml` in this directory is an **OpenAPI 3.0 description**, not OpenSpec configuration. OpenSpec artifacts live in `openspec/`.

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

- Java 17, Spring Boot 3.5, Spring Data JPA, Maven wrapper.
- REST controllers live in `src/main/java/sr3u/showvisitskeeper/controller`.
- Entities in `entities`, DTOs in `dto`, repositories in `repo`, business logic in `service`.
- API supports `GET` plus write operations (`POST`/`PUT`/`DELETE`) on `/item/{kind}`; identifiers are UUIDs; JSON is camelCase.
- Write specs and proposals in Russian; keep structural headings and SHALL/MUST in English.

## Verification

Run from `backend/`:

```powershell
.\mvnw.cmd test
```

or on Linux/macOS:

```bash
./mvnw test
```

Validate specs:

```bash
npx -y @fission-ai/openspec@latest validate --all
```

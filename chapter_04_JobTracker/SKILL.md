---
name: qa-careeros
description: Build, maintain, and extend QA CareerOS — the QA job-search command center in Chapter_04_JobTracker. Use when working on the app's pages, database, AI features, or when the user asks to add or change anything in the QA CareerOS / Chapter 04 job tracker project.
license: MIT
metadata:
  author: QA CareerOS
  version: "1.0"
---

# QA CareerOS — Agent Skill

You are working inside `Chapter_04_JobTracker/` (QA CareerOS). Read the relevant
`docs/*.md` files before making changes — they are the source of truth for product
intent, UI rules, and architecture.

## What this app is

A premium SaaS web app for QA engineers/SDETs: job application tracking, QA skill
profile + match scoring, a job analyzer, and an AI career coach. Next.js 16 (App
Router) + TypeScript + Tailwind v4 + shadcn/ui + Prisma 7 (SQLite, Postgres-ready).

## How to run

```bash
npm install                       # install deps
npx prisma migrate dev            # create schema (first time: --name init)
npm run db:seed                   # seed Dipsika + skills + applications
npm run dev                       # http://127.0.0.1:3000 (already binds 127.0.0.1)
npm run build && npm run lint     # verify before finishing
```

## Architecture rules (MANDATORY)

1. **AI never touches the database.** Flow:
   `UI → API route → Zod (input) → lib/ai/service.ts → provider → Zod (output) → repository → DB`.
   - `lib/ai/*` must NOT import Prisma or repositories. If you're about to add
     such an import, you're doing it wrong — put the DB work in the route instead.
2. **All DB access goes through `lib/repositories/*`.** Routes/pages never call
   `lib/prisma.ts` directly (except `lib/repositories/*` and the seed).
3. **Every AI response is Zod-validated** (`lib/ai/schemas.ts`) before it reaches
   the UI or DB. Invalid output → clean error, nothing written.
4. **Deterministic engines** (`lib/match.ts`, `lib/readiness.ts`) are pure — no AI.
5. **Portable schema:** no SQLite-specific SQL/raw queries; only portable Prisma
   types. Postgres swap = adapter change + `DATABASE_URL` (see DATABASE_SCHEMA.md).

## Directory map

```
src/app/(app)/          pages wrapped in AppShell (dashboard, applications, job-analyzer, skills, career-coach, settings, + V2 placeholders)
src/app/api/            route handlers (validation-first)
src/components/         layout/ ui/ shared/ + feature folders
src/lib/                prisma.ts, repositories/, validators/, ai/, match.ts, readiness.ts, quotes.ts
prisma/schema.prisma    models; seed.ts for sample data
docs/                   product source of truth (read before changing features)
```

## UI rules (the anti-generic-CRUD contract)

See `docs/UI_UX_GUIDELINES.md` for the full contract. Non-negotiables:

- Every data-loading surface has a skeleton; empty states have an icon + next
  action; errors are inline and recoverable.
- Hover + focus-visible on all interactive elements; consistent spacing/typography.
- Dark mode default; both themes must pass contrast.
- Subtle motion only (framer-motion), `prefers-reduced-motion` respected.
- Use `src/components/shared/*` (PageHeader, EmptyState, ErrorState, LoadingButton).
- **Server components cannot pass component functions to client components** —
  pass icon string names instead (see `KpiCard`).

## Schema quick reference

User → Skills (8 categories, level 1–5), Applications (8 stages, contacts/timeline/notes, cascade), SavedJobs (extracted = validated AI JSON). Seed is idempotent.

## Feature-add workflow

1. Read the relevant `docs/*.md` (FEATURES.md for behavior, AI_FEATURES.md for AI, UI_UX_GUIDELINES.md for visuals).
2. Add the API route (Zod input → repository / AI service).
3. Add the page/component following the UI contract.
4. `npm run build && npm run lint` must pass.
5. Test the flow via the UI or API endpoints; keep the mock AI provider working
   (no keys required) so the app stays demoable offline.

## Verification checklist

- [ ] `npm run build` passes (type check + lint clean)
- [ ] Dashboard, applications (kanban drag persists), analyzer (mock AI), skills (readiness updates), coach all work
- [ ] No `lib/ai/*` import of Prisma/repositories (grep to confirm)
- [ ] No changes outside `Chapter_04_JobTracker/`

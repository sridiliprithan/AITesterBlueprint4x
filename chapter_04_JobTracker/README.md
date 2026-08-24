# QA CareerOS — Chapter 04

**Your AI-powered command center for a better QA career.**

A premium SaaS web app for QA engineers/SDETs: track applications across a kanban
pipeline, maintain a QA skill profile, analyze job descriptions with AI, see your
match score and job DNA, and chat with an AI career coach — all running locally.

## Features (V1)

- **Dashboard** — KPIs, application funnel, QA readiness gauge with "Why N?", action center, context-aware quotes
- **Applications** — kanban (drag & drop), table, calendar, and rich detail pages (timeline, notes, contacts, AI actions)
- **Job Analyzer** — paste a JD → AI extracts role/skills/tools → deterministic match score → Job DNA bars
- **QA Skills** — 8-category skill matrix with levels; readiness updates instantly
- **AI Career Coach** — chat grounded in your skill profile and application funnel
- **Settings** — profile, dark/light theme, AI provider (mock or OpenAI-compatible)

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui · Framer Motion ·
Recharts · dnd-kit · Prisma 7 · SQLite (Postgres-ready) · Zod

## Getting started

```bash
npm install
npx prisma migrate dev          # create the SQLite schema (first run: --name init)
npm run db:seed                 # sample profile: Dipsika + 27 skills + 12 applications
npm run dev                     # http://127.0.0.1:3000
```

> `npm run dev` already binds `127.0.0.1` (Next 16 uses `-H`/`--hostname`).

## AI setup (optional)

Default is **mock** mode — no API key, fully offline, canned responses.

For real AI, copy `.env.example` → `.env` and set:

```bash
AI_PROVIDER="openai-compatible"
AI_BASE_URL="https://api.openai.com/v1"   # or GROQ / OpenRouter / Ollama
AI_API_KEY="sk-..."
AI_MODEL="gpt-4o-mini"
```

You can also configure this in **Settings → AI Provider** (session-only, stored in
your browser).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on 127.0.0.1:3000 |
| `npm run build` | Production build (type-check + lint) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed sample data (idempotent) |
| `npm run db:studio` | Prisma Studio |

## PostgreSQL migration (later phase)

The schema and repository layer are Postgres-ready by construction:

1. `npm i @prisma/adapter-pg pg`
2. Swap the adapter in `src/lib/prisma.ts` (`PrismaBetterSqlite3` → `PrismaPg`)
3. Point `DATABASE_URL` at Supabase/Neon
4. `npx prisma migrate deploy`

Full steps in [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md#migration-path).

## Docs

- [Product Vision](./docs/PRODUCT_VISION.md)
- [UI/UX Guidelines](./docs/UI_UX_GUIDELINES.md) — the anti-generic-CRUD contract
- [Architecture](./docs/ARCHITECTURE.md) — data flow, AI boundary, provider abstraction
- [Database Schema](./docs/DATABASE_SCHEMA.md)
- [Features](./docs/FEATURES.md)
- [AI Features](./docs/AI_FEATURES.md)
- [QA Skill System](./docs/QA_SKILL_SYSTEM.md)
- [Development Roadmap](./docs/DEVELOPMENT_ROADMAP.md)
- [Agent Skill](./SKILL.md) — for AI agents working on this project

## Scope note

Everything lives inside `Chapter_04_JobTracker/` — no files outside this folder
are created or modified.

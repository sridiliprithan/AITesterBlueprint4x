# QA CareerOS — Architecture

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, src/ layout) |
| Styling | Tailwind CSS v4 + shadcn/ui (Base UI) |
| Icons | lucide-react |
| Animation | framer-motion |
| Charts | Recharts |
| Drag & drop | @dnd-kit/core |
| ORM | Prisma 7 (driver adapters) |
| DB (V1) | SQLite via `@prisma/adapter-better-sqlite3` |
| DB (target) | PostgreSQL (Supabase/Neon) via `@prisma/adapter-pg` |
| Validation | Zod (both input and AI output) |
| AI | Provider abstraction: mock (offline) or any OpenAI-compatible API |

## Directory map

```
src/
├── app/                  # Next.js App Router
│   ├── (app)/            # route group wrapped in AppShell (sidebar + topbar + mobile nav)
│   │   ├── dashboard/    # KPIs, funnel, readiness, action center
│   │   ├── applications/ # list (kanban/table/calendar) + [id] detail
│   │   ├── job-analyzer/ # JD → extraction → match → DNA
│   │   ├── skills/       # skill matrix
│   │   ├── settings/     # profile, theme, AI config
│   │   ├── career-coach/ # chat UI
│   │   └── …             # V2 placeholders (interview, bug-lab, analytics)
│   └── api/              # route handlers (thin, validation-first)
├── components/
│   ├── layout/           # AppShell, sidebar, mobile nav, theme toggle
│   ├── ui/               # shadcn components (themed)
│   ├── shared/           # PageHeader, EmptyState, ErrorState, LoadingButton, skeletons
│   ├── dashboard/ applications/ analyzer/ skills/ coach/ settings/
├── lib/
│   ├── prisma.ts         # singleton client + SQLite driver adapter
│   ├── repositories/     # THE only DB boundary
│   ├── validators/       # zod schemas for all API input
│   ├── match.ts          # deterministic match engine (pure)
│   ├── readiness.ts      # deterministic readiness engine (pure)
│   ├── quotes.ts         # context-aware quote engine
│   └── ai/               # types, service, provider factory, schemas
├── hooks/                # useCountUp, useApplications
└── types/                # shared domain types
```

## Data flow

### Normal writes (UI → DB)

```
UI → Server Action/API route → Zod validation → repository → Prisma → DB
```

### AI flows (never direct DB access)

```
UI → API route
   → Zod validation (input)
   → AI service (lib/ai/service.ts — no Prisma import allowed)
   → provider (mock | openai-compatible)
   → Zod validation (output schema)
   → repository → DB   (only validated structured data)
   → UI
```

**Rules enforced in review:**

- `lib/ai/*` never imports Prisma or repositories.
- Every AI-originated value passes its zod schema before reaching UI or DB.
- Routes/pages never touch Prisma directly — only `lib/repositories/*`.
- `lib/prisma.ts` is the only module allowed to construct the Prisma client.

## Database portability (SQLite → PostgreSQL)

- The schema uses only portable Prisma types (`String`, `Int`, `Boolean`, `DateTime`, `Json`, enums) — no provider-specific SQL, no raw queries.
- Switching to Postgres = swap the adapter in `lib/prisma.ts` for `@prisma/adapter-pg`, point `DATABASE_URL` at Supabase/Neon, run `npx prisma migrate deploy`. No repository or route changes expected.
- Full steps in [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md#migration-path).

## AI provider abstraction

`lib/ai/types.ts` defines `AIProvider { chat(messages, opts) }`. `lib/ai/provider.ts`
implements `MockProvider` (canned responses, zero keys) and
`OpenAICompatibleProvider` (works with OpenAI, GROQ, OpenRouter, Ollama via
`AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL`). The factory is env-driven
(`AI_PROVIDER`); Settings can override per session into localStorage. Swapping
models never touches app code.

## Security notes

- V1 has a single seeded user (no auth) — intentional, local-first. Auth is a
  later phase (see roadmap).
- Coach context is sanitized: skill summaries and per-stage counts only, never
  raw freeform notes.
- API keys are never sent to the client; they live in `.env` or session
  localStorage (mock-safe).

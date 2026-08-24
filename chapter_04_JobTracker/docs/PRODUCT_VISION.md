# QA CareerOS — Product Vision

**Tagline:** *Your AI-powered command center for a better QA career.*

## What it is

QA CareerOS is a premium SaaS product for QA engineers and SDETs that combines:

- **Job Tracking** — a full application pipeline (wishlist → accepted) with kanban, table, and calendar views
- **QA Skill Intelligence** — a structured skill profile across 8 categories, match scoring, and skill-gap analysis
- **Interview Preparation** — per-application AI prep, mock interviews, and a career coach
- **Testing Practice** — a Bug Lab for writing and scoring world-class defect reports
- **Career Analytics** — application funnels, market demand insights, and personal career insights
- **AI Career Coaching** — a conversational coach grounded in the user's real application data and skill profile

The product answers one question above all others:

> **Does this help a QA engineer get a better job?**

If a feature doesn't, it doesn't ship — even if AI can do it.

## Target users

- Manual QA engineers
- QA automation engineers
- SDETs
- Software test engineers
- QA leads
- Junior QA engineers looking for a first role
- QA engineers transitioning manual → automation

## Design direction

Premium SaaS + developer tool. Think Linear, Vercel, modern developer platforms —
**not** generic Bootstrap dashboards. Dark mode default, near-black/slate base,
indigo/violet accent used sparingly, subtle purposeful motion. See
[UI_UX_GUIDELINES.md](./UI_UX_GUIDELINES.md).

## Core principles

1. **AI never touches the database directly.** All writes flow through validation; AI output is always schema-validated before it reaches the UI or DB.
2. **Deterministic engines where possible.** Match scores and readiness are computed with pure functions — AI only adds extraction and conversation.
3. **The score must explain itself.** Never show "78" — show "Why 78?" with the reasons.
4. **Context-aware, not quote-spammy.** Quotes appear at meaningful moments, never everywhere.
5. **Local-first in V1, cloud-ready by design.** Runs offline on SQLite; the schema and repository layer are PostgreSQL-ready for Supabase/Neon.

## V1 scope (this build)

- Dashboard (KPIs, funnel, readiness, action center, quotes)
- Applications (kanban with drag-and-drop, table, calendar, detail pages)
- Job Analyzer (JD → structured extraction → match score → job DNA)
- QA Skills profile (add/remove/level skills, readiness updates)
- AI Career Coach (chat grounded in sanitized user context)
- Settings (profile, theme, AI provider)
- Mock AI provider so everything runs with zero API keys

Later phases (V2+): interview coach, mock interview, bug lab, analytics, resume
tailoring, browser extension, email/calendar integration. See
[DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md).

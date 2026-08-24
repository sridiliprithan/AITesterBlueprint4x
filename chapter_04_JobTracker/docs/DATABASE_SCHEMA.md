# QA CareerOS — Database Schema

## Provider & portability

- **V1:** SQLite (`DATABASE_URL="file:./dev.db"`) with Prisma 7 driver adapter `@prisma/adapter-better-sqlite3`.
- **Target:** PostgreSQL (Supabase/Neon) with `@prisma/adapter-pg`.
- The schema uses only portable Prisma types. **No SQLite-specific SQL anywhere** — no raw queries, no provider-specific types outside the schema.
- `lib/prisma.ts` is the only module that constructs the client; `lib/repositories/*` is the only layer that talks to it.

## Models

### User

| field | type | notes |
|---|---|---|
| id | String (cuid) | PK |
| name | String | |
| email | String | unique |
| title | String? | e.g. "Senior QA Engineer" |
| location | String? | |
| bio | String? | |
| createdAt / updatedAt | DateTime | |

Relations: `skills`, `applications`, `savedJobs` (all cascade).

### Skill

| field | type | notes |
|---|---|---|
| id | String (cuid) | PK |
| category | enum SkillCategory | Testing, Automation, API, Programming, Database, Performance, DevOps, Cloud |
| name | String | e.g. "Selenium" |
| level | Int (1–5) | 1 beginner … 5 expert |
| years | Float | |
| userId | String | FK → User |

Unique: `[userId, name]`.

### Company

| field | type |
|---|---|
| id | String (cuid) PK |
| name | String (unique) |
| website | String? |
| location | String? |

### Application

| field | type | notes |
|---|---|---|
| id | String (cuid) | PK |
| role | String | |
| location / salary / jobUrl / jobDescription | String? | |
| stage | enum ApplicationStage | WISHLIST, APPLIED, SCREENING, INTERVIEW, OFFER, ACCEPTED, REJECTED, WITHDRAWN |
| matchScore | Int? | 0–100, from the deterministic match engine |
| appliedAt | DateTime? | |
| companyId | String | FK → Company (cascade) |
| userId | String | FK → User (cascade) |

Relations: `contacts`, `timeline`, `notes` (all cascade).

### Contact

`id`, `name`, `type` (enum: RECRUITER | HIRING_MANAGER), `email?`, `phone?`, `applicationId` FK.

### TimelineEvent

`id`, `date`, `title`, `description?`, `applicationId` FK.

### Note

`id`, `content`, `createdAt`, `applicationId` FK.

### SavedJob

| field | type | notes |
|---|---|---|
| id | String (cuid) | PK |
| company / role | String | |
| url | String? | |
| jd | String | full job description text |
| extracted | Json? | **Zod-validated** AI extraction output |
| matchScore | Int? | from the deterministic match engine |
| userId | String | FK → User |

## Write discipline

Every write path:

1. API route receives request.
2. Zod validates input (`lib/validators/index.ts`).
3. AI-originated data is additionally validated against its output schema (`lib/ai/schemas.ts`) before it ever reaches a repository.
4. Repository call → Prisma.

## Seed strategy

`prisma/seed.ts` (run via `npm run db:seed`, tsx):

- Deletes existing user/company rows, then creates:
  - **Dipsika** — Senior QA Engineer, Bangalore
  - **27 skills** across all 8 categories (levels mapped to the blueprint's readiness breakdown)
  - **12 applications** spanning every stage, with contacts, timelines, and notes
  - **4 saved jobs**

Idempotent — safe to re-run.

## Migration path (SQLite → PostgreSQL)

1. Install the adapter: `npm i @prisma/adapter-pg pg`
2. In `lib/prisma.ts`, swap `PrismaBetterSqlite3` for `PrismaPg` with the Postgres connection string.
3. Point `DATABASE_URL` at Supabase/Neon.
4. Run `npx prisma migrate deploy` (schema is portable by construction — no SQL edits expected).
5. Verify: `npm run build`, then exercise dashboard + applications + analyzer.

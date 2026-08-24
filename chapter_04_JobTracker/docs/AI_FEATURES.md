# QA CareerOS — AI Features

## Architecture rule (non-negotiable)

```
UI → API route → Zod (input) → AI service → provider → Zod (output) → repository → DB
```

- `lib/ai/service.ts` is the **only** AI entry point. It has **no Prisma import and no database access**.
- Providers (`lib/ai/provider.ts`) implement one interface: `chat(messages, { json })`.
- Every AI response is validated against a schema in `lib/ai/schemas.ts` before reaching the UI or DB.
- Invalid AI output → clean error, nothing written.

## Providers

| Provider | When | Config |
|---|---|---|
| `mock` | Default. Zero keys, fully offline, canned structured responses | `AI_PROVIDER=mock` |
| `openai-compatible` | OpenAI, GROQ, OpenRouter, Ollama | `AI_PROVIDER=openai-compatible` + `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` |

Settings page can override provider/base/key/model into localStorage for the session.

## Feature 1: Job extraction (`extractJob`)

- **Input:** job description text
- **Prompt:** system instructs "extract structured data, return ONLY JSON" with the exact shape
- **Output schema (`jobExtractionSchema`):** role, company, experience, location, salary, requiredSkills[], preferredSkills[], responsibilities[], testingTools[], programmingLanguages[], cloudDevOps[]
- **Flow:** route validates JD → service calls provider (json mode) → strip code fences → `JSON.parse` → `jobExtractionSchema.parse` → **rejected on failure** → deterministic match → repository saves

## Feature 2: Career coach (`coachReply`)

- **Input:** user message + sanitized context (skill summary `Name (n/5), …` + per-stage application counts — **never raw notes**)
- **Output:** plain text reply (schema-wrapped defensively)
- Mock returns canned advice; real provider streams nothing in V1 (returns full reply)

## Feature 3: AI actions on application detail

- Generate follow-up email (mock returns a personalizable draft with subject)
- Prepare interview (mock returns a 7-point prep plan: technical, automation, API, SQL, scenarios, behavioral, company)
- Both call the coach endpoint with a targeted system prompt

## Privacy rules

1. The coach never receives freeform notes, contacts, or salary strings — only aggregates.
2. API keys never leave the server env (or the user's own browser localStorage for session override).
3. AI writes are always structured + validated; there is no path for free-form AI text into the DB.

## Mock responses

The mock provider inspects the last user message for keywords and returns realistic canned JSON/text so the whole app is demoable without keys. Keep mock output shaped exactly like real provider output so the validation path is exercised in dev.

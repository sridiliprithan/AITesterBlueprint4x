# gemini.md — Project Map & State Tracking

> **This file is LAW.** Schema changes, rule additions, and architecture modifications are recorded here.

## Project Map
```
Chapter_03_BLAST_Framework/
├── gemini.md          # Project Map & State Tracking (this file)
├── LLM.md             # Project Constitution
├── task_plan.md       # Phases, goals, checklists
├── findings.md        # Research, discoveries, constraints
├── progress.md        # What was done, errors, tests, results
├── B.L.A.S.T.md       # The protocol itself
├── Objective.md       # The task definition
├── .env               # API Keys/Secrets (verified in Link phase)
├── architecture/      # Layer 1: SOPs (The "How-To")
├── tools/             # Layer 3: Python Scripts (The "Engines")
├── backend/           # FastAPI backend (proxies Jira + GROQ, holds secrets)
├── react-app/         # Layer: React UI (Stylize phase, Vite + JS)
└── .tmp/              # Temporary Workbench (Intermediates)
```

## State Tracking
- **Phase:** 5 (Trigger) — deployed & verified locally; app runs
- **Jira fetch:** ✅ verified with KAN-6; VWO-48 absent on this instance (404)
- **GROQ generation:** ✅ verified (`openai/gpt-oss-120b` replies)
- **React app:** ✅ built, tested in headless browser (Generate + Settings flows verified)

## Decisions (from Discovery, 2026-08-17)
| Question | Decision |
|---|---|
| North Star | Lightweight React app: settings (Jira + GROQ) → enter Jira ID → auto-generate Test Plan |
| Integrations | Jira Cloud REST API + GROQ (`openai/gpt-oss-120b`, FREE) |
| Source of Truth | The Jira ticket (VWO-48) — fetched live via REST API |
| Delivery Payload | Test Plan rendered in React UI + downloadable `.md` file + copy-to-clipboard |
| Behavioral Rules | Use only ticket content (anti-hallucination); secrets in `.env`; work only inside Chapter_03 |
| Architecture | React (Vite, JavaScript) + tiny FastAPI backend proxy (Jira Cloud blocks CORS) |

## Data Schema (Data-First Rule)

> Status: **FINAL — approved via Discovery.**

### Input Schema — Settings (UI form → backend config)
```json
{
  "jira_email": "string",
  "jira_api_token": "string",
  "jira_base_url": "string",
  "groq_api_key": "string",
  "groq_model_name": "string (default: openai/gpt-oss-120b)"
}
```

### Input Schema — Request (POST /api/generate-test-plan)
```json
{
  "jira_ticket_key": "string (e.g. VWO-48)"
}
```

### Output Schema — Ticket (from Jira REST API, plain-text normalized)
```json
{
  "ticket_key": "string",
  "summary": "string",
  "description": "string (plain text, ADF unwrapped)",
  "acceptance_criteria": "string",
  "status": "string",
  "ticket_type": "string",
  "error": "null"
}
```

### Output Schema — Test Plan (from GROQ, rendered in UI)
```json
{
  "ticket_key": "string",
  "test_plan_markdown": "string",
  "generated_at": "ISO-8601 timestamp",
  "model": "string",
  "error": "null"
}
```

### Error Schema (all endpoints on failure)
```json
{
  "error": "string (human-readable message)",
  "detail": "string (optional technical detail)"
}
```

## Behavioral Rules (Codified)
1. Test plan content must be traceable ONLY to the fetched ticket (anti-hallucination prompt rules).
2. Secrets (`JIRA_API_TOKEN`, `GROQ_API_KEY`) never leave the backend; the React app stores them via backend config API only.
3. Default GROQ model: `openai/gpt-oss-120b`.
4. Jira description ADF (Atlassian Document Format) must be flattened to plain text before prompting.

## Maintenance Log
- **2026-08-17:** Project initialized.
- **2026-08-17:** Discovery answered; Data Schema FINAL; awaiting Blueprint approval.
- **2026-08-17:** Blueprint approved. Link verified (Jira 200, GROQ 200). Tools built & tested (KAN-6 → full plan).
- **2026-08-17:** Backend (FastAPI) + React (Vite) built. End-to-end verified in headless Chrome: Generate KAN-6 → rendered Test Plan with all sections; Settings save works; tokens masked; CORS OK.
- **2026-08-17:** Known limitation — VWO-48 not present on the Jira instance; app surfaces "ticket not found" and accepts any valid key. GROQ free-tier TPM 8k limit → prompts truncated defensively (max_tokens 2048).

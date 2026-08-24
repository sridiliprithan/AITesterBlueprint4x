# JIRA Test Plan Generator (B.L.A.S.T. — Chapter 03)

A lightweight React app that takes Jira configuration + GROQ API details in a Settings screen,
accepts a Jira ticket ID (e.g. `VWO-48`), fetches the ticket automatically, and generates a full
enterprise Test Plan via GROQ `openai/gpt-oss-120b` (FREE).

## Architecture

```
B.L.A.S.T. protocol:
  architecture/   Layer 1 — SOPs (jira_sop.md, groq_sop.md, test_plan_sop.md)
  tools/          Layer 3 — deterministic Python engines
  backend/        FastAPI proxy (holds secrets; Jira Cloud blocks browser CORS)
  react-app/      React (Vite, JavaScript) UI — Settings + Generate tabs
```

## How to run

### 1. Backend (port 8000)
```bash
cd backend
py -m pip install -r requirements.txt
py -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (port 5173)
```bash
cd react-app
npm install
npm run dev -- --host 127.0.0.1
```
Open http://127.0.0.1:5173/

### 3. Use it
- **Settings tab** — Jira email, API token, base URL, GROQ API key, model (default `openai/gpt-oss-120b`).
  Credentials are stored server-side in `.tmp/app_config.json` (never in the browser).
- **Generate Test Plan tab** — enter a ticket key (e.g. `KAN-6`), click Generate.
  The plan renders in Markdown with **Download .md** and **Copy** actions.

## Configuration
Secrets come from `.env` (chapter root) and can be overridden via the Settings screen
(saved to `.tmp/app_config.json`).

## CLI tools
```bash
py tools/handshake_jira.py KAN-6      # verify Jira link
py tools/handshake_groq.py            # verify GROQ link
py tools/test_plan_generator.py KAN-6 # generate plan to .tmp/test_plan_KAN-6.md
```

## Notes & known limitations
- VWO-48 is **not present** on the configured Jira instance (`sridilip.atlassian.net` — projects KAN, SAM1).
  The app surfaces "ticket not found" cleanly and works with any valid key (e.g. `KAN-6`).
- GROQ free tier caps at 8000 tokens/min → prompts are truncated defensively (max_tokens 2048).
- Jira search API `/rest/api/3/search` is deprecated (410); this app only needs `GET /rest/api/3/issue/{key}`.

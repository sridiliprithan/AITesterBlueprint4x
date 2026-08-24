# Findings — Research, Discoveries, Constraints

> Updated by the System Pilot. This file is *memory*.

## Objective (verbatim from Objective.md)
- Build a lightweight React application.
- Settings inputs: Jira configuration, Jira email ID, Jira token, Jira base URL, GROQ connection API details.
- Take a JIRA ID (e.g. VWO-48) and create the Test Plan automatically.
- Fetch VWO-48 automatically from Jira.
- LLM: GROQ — `openai/gpt-oss-120b` (FREE).
- Jira fetch via email, token, base URL.

## Discovery Answers (2026-08-17)
- **North Star:** Lightweight React app — configure Jira + GROQ in Settings, enter Jira ID, auto-generate Test Plan.
- **Integrations:** Jira Cloud REST API + GROQ `openai/gpt-oss-120b` (FREE). Credentials exist in repo-root `.env`.
- **Source of Truth:** The Jira ticket (VWO-48), fetched live via REST API.
- **Delivery Payload:** Test Plan rendered in the React UI + downloadable `.md` + copy-to-clipboard.
- **Behavioral Rules:** Only ticket content feeds the plan (anti-hallucination); secrets in `.env`; scope = Chapter_03 only.
- **Architecture (approved):** React (Vite, JavaScript) + tiny FastAPI backend proxy (Jira Cloud blocks browser CORS).

## Research (Phase 1.3, 2026-08-17)
- GROQ model `openai/gpt-oss-120b` is live on GroqCloud, OpenAI-compatible endpoint: `https://api.groq.com/openai/v1/chat/completions`. Context 131k, max output 65,536.
- Jira Cloud REST API v3: `GET {base}/rest/api/3/issue/{key}?fields=...`; description returned as Atlassian Document Format (ADF) — must be flattened to plain text.

## Link Verification (Phase 2, 2026-08-17)
- **GROQ:** ✅ Handshake OK — model `openai/gpt-oss-120b` replies.
- **Jira auth:** ✅ 200 on `/rest/api/3/project/search`.
- **Projects available:** `KAN` ("My AI Project"), `SAM1` ("Example Billing System Dev").
- **VWO-48 does NOT exist** on this Jira instance (404). Closest ticket: **KAN-6** ("Login Page - vwo", Story) — rich auth ticket, used as the verified test ticket. App still accepts any key; VWO-48 remains the objective's default example.
- **Jira API note:** old `/rest/api/3/search` is deprecated (410) → must use `POST /rest/api/3/search/jql` with a bounded JQL (project restriction required). Ticket fetch by key via `/rest/api/3/issue/{key}` works fine.
- **GROQ free tier:** hard 8000 tokens-per-minute limit → prompt must stay compact (truncate description to ~4000 chars, max_tokens 2048). 413 error observed at 8744 tokens.
- **Windows console:** printing unicode (e.g. `\u2011`) to stdout fails with `charmap` codec → write outputs to `.tmp/` as UTF-8 instead.

## Toolchain (discovered 2026-08-17)
- Node v24.15.0, npm 11.12.1 available.
- `python` not on PATH; use `py` launcher → Python 3.12.4 (anaconda3).

## Constraints
- Scope limited to `Chapter_03_BLAST_Framework/` only.
- Do not reference or copy Chapter_01 / Chapter_02 code.
- B.L.A.S.T. protocol phases are mandatory: init memory before code, data schema before tools.
- API keys live in `.env`, never hardcoded in source.
- Use `.tmp/` for intermediate files.

## Discoveries (populated during execution)
- (pending) Jira REST endpoint shape: `GET {base}/rest/api/3/issue/{key}`
- (pending) GROQ endpoint: `https://api.groq.com/openai/v1/chat/completions`
- (pending) Model availability: `openai/gpt-oss-120b`

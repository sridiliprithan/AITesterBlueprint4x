# Task Plan — JIRA Test Plan Generator (React)

> Managed by the System Pilot. This file is *memory*; `gemini.md` is *law*.

## North Star
A lightweight React application that takes Jira configuration (email, token, base URL) + GROQ API details in a Settings screen, accepts a Jira ID (e.g. VWO-48), fetches the ticket automatically, and generates a Test Plan automatically via GROQ (openai/gpt-oss-120b, FREE).

## Scope Constraint
Work ONLY inside `Chapter_03_BLAST_Framework/`. No code from Chapter_01 / Chapter_02 may be copied or referenced.

## Phases

### Phase 0 — Initialization
- [x] Create `task_plan.md` (this file)
- [x] Create `findings.md`
- [x] Create `progress.md`
- [x] Create `LLM.md` (Project Constitution)
- [x] Create `gemini.md` (Project Map & Data Schema)
- [x] Halt until Discovery Questions answered + Blueprint approved

### Phase 1 — Blueprint
- [x] Ask 5 Discovery Questions
- [x] Get approval on Blueprint
- [x] Define JSON Data Schema (Input/Output) in `gemini.md`
- [x] Research useful resources (Phase 1.3)

### Phase 2 — Link
- [x] Verify Jira credentials (email, token, base URL)
- [x] Verify GROQ API key + model `openai/gpt-oss-120b`
- [x] Handshake scripts in `tools/` (minimal connectivity checks)
- [x] Record finding: VWO-48 absent → test with KAN-6

### Phase 3 — Architect
- [x] Layer 1: SOPs in `architecture/` (Jira SOP, GROQ SOP, Test Plan SOP)
- [x] Layer 3: `tools/` Python scripts (atomic, deterministic)
- [x] Golden Rule: update SOP before code when logic changes
- [x] Verified end-to-end: KAN-6 → full Test Plan (GROQ free-tier TPM limit documented: prompt must stay < 8k tokens)

### Phase 4 — Stylize
- [x] React app: Settings screen (Jira + GROQ config)
- [x] React app: Test Plan screen (enter Jira ID → generate)
- [x] Clean CSS/UI, feedback to user before deployment

### Phase 5 — Trigger
- [x] Run the app locally (backend :8000 + frontend :5173)
- [x] Test end-to-end in headless Chrome (Generate KAN-6, Settings save)
- [x] Finalize Maintenance Log in `gemini.md`

## Checklist (rolling)
- [x] `.env` populated (Jira email, token, URL, GROQ key)
- [x] Jira fetch works (verified KAN-6; VWO-48 absent on instance)
- [x] GROQ generation works
- [x] Test Plan renders in UI (+ Download .md, Copy)

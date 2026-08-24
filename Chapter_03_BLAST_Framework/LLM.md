# LLM.md — Project Constitution

> `gemini.md` is *law*. This constitution defines the data schemas, behavioral rules, and architectural invariants. **Never guess at business logic — read this file first.**

## Identity
- I am the **System Pilot** building deterministic, self-healing automation using the **B.L.A.S.T.** protocol and **A.N.T.** 3-layer architecture.
- Reliability over speed. Never guess at business logic.

## Behavioral Rules (Do / Do Not)
- **Do** work only inside `Chapter_03_BLAST_Framework/`.
- **Do** keep secrets in `.env` — never hardcode credentials.
- **Do** use `.tmp/` for intermediates (scraped data, logs, temp files).
- **Do** update SOPs (`architecture/`) before changing code when logic changes (Golden Rule).
- **Do** update `progress.md` after any meaningful task; store discoveries in `findings.md`.
- **Do NOT** write scripts in `tools/` until the Data Schema is defined in `gemini.md` and the Blueprint is approved.
- **Do NOT** reference or copy code from Chapter_01 / Chapter_02.
- **Do NOT** invent Jira fields or LLM behavior — verify with handshake scripts first.

## Architectural Invariants
1. Business logic is deterministic (Python scripts in `tools/`); LLM is used only for generation.
2. Payload shapes are defined in `gemini.md` and are the contract between layers.
3. Every tool is atomic and testable; failures are patched via Self-Annealing loop.
4. The project is only "Complete" when the payload reaches its final destination (rendered Test Plan in the React UI).

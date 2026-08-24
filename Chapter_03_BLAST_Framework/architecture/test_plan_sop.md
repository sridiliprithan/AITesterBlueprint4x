# SOP: Build Test Plan (Prompt Orchestration)

> Layer 1 SOP. If this logic changes, update this file BEFORE the code.

## Goal
Orchestrate: fetch Jira ticket → build an anti-hallucination prompt → call GROQ → return a full enterprise Test Plan in Markdown.

## Input
- `ticket_key` (e.g. `VWO-48`)
- (config from `.env` / settings)

## Pipeline (deterministic order)
1. **Fetch** ticket via Jira SOP (normalized dict).
2. **Build prompt** (template below).
3. **Generate** via GROQ SOP.
4. **Return** `{ ticket_key, test_plan_markdown, generated_at, model }`.

## Prompt Structure (anti-hallucination)
System role:
- You are a Senior QA Architect with 15 years of enterprise test planning experience.
- Use ONLY the Jira ticket content provided. Do NOT invent features, APIs, error codes, UI elements, or behavior.
- If information is missing or unclear, state "Not specified" — never guess.
- Every test case must be traceable to the ticket content.
- If a detail is inferred, label it "Inference (low confidence)".

User content:
- Ticket key, summary, status, type, description (plain text), acceptance criteria (if any).
- Requested Test Plan sections (Markdown, enterprise grade):
  1. `# Test Plan — {ticket_key}`
  2. Objective
  3. Scope (In / Out)
  4. Test Strategy (Functional, Negative, Validation, Edge, Regression, Security)
  5. Test Environment
  6. Test Cases — each with:
     - `| ID | Summary | Preconditions | Steps | Expected Result | Priority |` (Markdown table, or structured list if better for readability)
  7. Risks & Mitigations
  8. Entry / Exit Criteria

## Behavioral Rules
- Output ONLY the Test Plan Markdown; no preamble/commentary.
- Deterministic framing: temperature 0.2.
- The React app renders this Markdown and offers download + copy.

## Edge Cases
- Ticket not found → propagate the Jira SOP error as-is (app shows it).
- Empty description → prompt explicitly says description is empty; plan should say "Not specified" rather than fabricate.
- GROQ failure → propagate readable error.

## Known Learnings
- KAN-6 ("Login Page - vwo") is the verified test ticket on this instance.
- Full plan (Objective → Entry/Exit) is the approved delivery format.

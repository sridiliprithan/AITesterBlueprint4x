# SOP: Fetch Jira Ticket

> Layer 1 SOP. If this logic changes, update this file BEFORE the code.

## Goal
Given a Jira ticket key (e.g. `VWO-48`), fetch the ticket from Jira Cloud and return a normalized plain-text payload for LLM prompting.

## Input
- `ticket_key`: string, e.g. `VWO-48`

## Credentials (from `.env`)
- `JIRA_EMAIL`, `JIRA_BASE_URL`, `JIRA_API_TOKEN`

## Endpoint
`GET {JIRA_BASE_URL}/rest/api/3/issue/{ticket_key}?fields=summary,description,status,issuetype`

- Auth: HTTP Basic (`JIRA_EMAIL` : `JIRA_API_TOKEN`).
- Response: Jira Cloud issue JSON. `fields.description` is **ADF** (Atlassian Document Format) — a nested dict — NOT plain text.

## Logic (deterministic)
1. Strip trailing `/` from `JIRA_BASE_URL`.
2. GET the endpoint with Basic Auth, 20s timeout.
3. Handle status codes:
   - `401` → "Jira authentication failed. Check email and API token."
   - `404` → "Jira ticket {key} not found."
   - other non-2xx → raise with status + body snippet.
4. Flatten ADF `description` to plain text (recursive walk of `content` blocks; text nodes joined; listItems prefixed with `- `; headings on new lines).
5. Extract `status.name`, `issuetype.name`.
6. Return normalized dict (see schema in `gemini.md`).

## Edge Cases
- Empty/missing description → `""`.
- Description as plain string → returned as-is.
- Network failure → human-readable error.

## Known Learnings (from Link phase)
- VWO-48 is NOT on this instance → app must surface "ticket not found" clearly, not crash.
- Old `/rest/api/3/search` is deprecated (410) — use `/search/jql` with bounded JQL if search is ever needed (not needed for this app).

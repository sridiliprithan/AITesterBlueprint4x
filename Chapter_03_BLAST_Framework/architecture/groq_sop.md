# SOP: Call GROQ (openai/gpt-oss-120b)

> Layer 1 SOP. If this logic changes, update this file BEFORE the code.

## Goal
Send a prompt to GROQ's OpenAI-compatible chat completions endpoint using the FREE model `openai/gpt-oss-120b` and return the generated text.

## Credentials (from `.env`)
- `GROQ_API_KEY`, `GROQ_MODEL_NAME` (default `openai/gpt-oss-120b`)

## Endpoint
`POST https://api.groq.com/openai/v1/chat/completions`

Headers: `Authorization: Bearer {GROQ_API_KEY}`, `Content-Type: application/json`

Body:
```json
{
  "model": "openai/gpt-oss-120b",
  "messages": [{"role": "user", "content": "<prompt>"}],
  "temperature": 0.2,
  "max_tokens": 8192
}
```

## Logic (deterministic wrapper)
1. Require `GROQ_API_KEY` — error if missing.
2. POST with 60s timeout.
3. Handle status codes:
   - `401` → "GROQ authentication failed. Check the API key."
   - `404` → "GROQ model '{model}' not found."
   - other non-2xx → raise with status + body.
4. Parse `choices[0].message.content`.

## Edge Cases
- Empty API key → clear error, never leak the key.
- Long prompts: max_tokens 8192 is ample for a full test plan; if output truncates, raise visible warning.
- GROQ is free-tier: occasional rate limiting possible → surface HTTP 429 as a readable message.

## Known Learnings (from Link phase)
- Model verified working (handshake returned `GROQ_CONNECTION_OK`).
- 401/404 handling verified in handshake script.

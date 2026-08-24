"""
Deterministic GROQ client. See architecture/groq_sop.md.
"""
import os
from typing import Any, Dict

import requests


class GroqClientError(Exception):
    """Raised when the GROQ API call fails."""


def call_groq(prompt: str, env: Dict[str, str] | None = None, max_tokens: int = 2048) -> Dict[str, Any]:
    """Send a prompt to GROQ chat completions. env: optional override dict (from settings)."""
    cfg = env if env is not None else os.environ
    api_key = cfg.get("GROQ_API_KEY", "")
    if not api_key:
        raise GroqClientError("GROQ API key is not configured.")
    model = cfg.get("GROQ_MODEL_NAME", "openai/gpt-oss-120b")
    if not model:
        raise GroqClientError("GROQ model name is not configured.")

    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
        "max_tokens": max_tokens,
    }
    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=60)
    except requests.RequestException as exc:
        raise GroqClientError(f"Could not reach GROQ API: {exc}") from exc

    if resp.status_code == 401:
        raise GroqClientError("GROQ authentication failed. Check the API key.")
    if resp.status_code == 404:
        raise GroqClientError(f"GROQ model '{model}' not found. Verify the model name.")
    if resp.status_code == 429:
        raise GroqClientError("GROQ rate limit hit (429). Try again in a moment.")
    if not resp.ok:
        raise GroqClientError(f"GROQ API error {resp.status_code}: {resp.text[:300]}")

    choices = resp.json().get("choices", [])
    if not choices:
        raise GroqClientError("GROQ returned no choices.")
    content = (choices[0].get("message") or {}).get("content")
    if not content:
        raise GroqClientError("GROQ returned empty content.")
    return {"text": content.strip(), "model": model}

"""
Handshake: verify GROQ connectivity with the configured model.

Usage:
    py tools/handshake_groq.py
"""
import json
import os
import sys
from pathlib import Path

import requests


def load_env() -> None:
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, value = line.partition("=")
                os.environ.setdefault(key.strip(), value.strip())


def call_groq(prompt: str, max_tokens: int = 512) -> str:
    api_key = os.getenv("GROQ_API_KEY", "")
    model = os.getenv("GROQ_MODEL_NAME", "openai/gpt-oss-120b")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY not set in .env")
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
        "max_tokens": max_tokens,
    }
    resp = requests.post(url, headers=headers, json=payload, timeout=60)
    if resp.status_code == 401:
        raise RuntimeError("GROQ auth failed (401) - check API key")
    if resp.status_code == 404:
        raise RuntimeError(f"GROQ model '{model}' not found (404)")
    resp.raise_for_status()
    choices = resp.json().get("choices", [])
    if choices:
        return choices[0]["message"]["content"]
    raise RuntimeError("GROQ returned no choices")


def main() -> None:
    load_env()
    model = os.getenv("GROQ_MODEL_NAME", "openai/gpt-oss-120b")
    try:
        text = call_groq("Reply with exactly: GROQ_CONNECTION_OK")
        print(f"[OK] GROQ handshake with model '{model}':")
        print(json.dumps({"model": model, "reply": text.strip()}, indent=2))
    except Exception as exc:
        print(f"[FAIL] {exc}")
        sys.exit(1)


if __name__ == "__main__":
    main()

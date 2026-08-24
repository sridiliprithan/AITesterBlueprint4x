"""
Handshake: verify Jira Cloud connectivity and ticket fetch for a given key.

Usage:
    py tools/handshake_jira.py VWO-48
"""
import json
import os
import sys
from pathlib import Path

import requests
from requests.auth import HTTPBasicAuth


def load_env() -> None:
    """Load .env from this chapter directory."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, value = line.partition("=")
                os.environ.setdefault(key.strip(), value.strip())


def flatten_adf(description) -> str:
    """Flatten Jira ADF (dict) or plain string to plain text."""
    if not description:
        return ""
    if isinstance(description, str):
        return description
    if isinstance(description, dict):
        chunks = []
        for block in description.get("content", []):
            chunks.append(_walk_block(block))
        return "\n".join(c for c in chunks if c).strip()
    return str(description)


def _walk_block(block) -> str:
    block_type = block.get("type", "")
    lines = []
    for child in block.get("content", []):
        if child.get("type") == "text":
            lines.append(child.get("text", ""))
        else:
            lines.append(_walk_block(child))
    if block_type in ("listItem",):
        return "- " + " ".join(lines)
    if block_type in ("heading",):
        return "\n" + " ".join(lines)
    return "\n".join(lines)


def fetch_ticket(ticket_key: str) -> dict:
    base = os.getenv("JIRA_BASE_URL", "").rstrip("/")
    if not base:
        raise RuntimeError("JIRA_BASE_URL not set in .env")
    url = f"{base}/rest/api/3/issue/{ticket_key}"
    auth = HTTPBasicAuth(os.getenv("JIRA_EMAIL", ""), os.getenv("JIRA_API_TOKEN", ""))
    resp = requests.get(url, auth=auth, params={"fields": "summary,description,status,issuetype"}, timeout=20)
    if resp.status_code == 401:
        raise RuntimeError("Jira auth failed (401) - check email/token")
    if resp.status_code == 404:
        raise RuntimeError(f"Jira ticket {ticket_key} not found (404)")
    resp.raise_for_status()
    fields = resp.json().get("fields", {})
    return {
        "ticket_key": ticket_key,
        "summary": fields.get("summary", ""),
        "description": flatten_adf(fields.get("description")),
        "status": (fields.get("status") or {}).get("name", ""),
        "ticket_type": (fields.get("issuetype") or {}).get("name", ""),
    }


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: py tools/handshake_jira.py VWO-48")
        sys.exit(1)
    load_env()
    ticket_key = sys.argv[1]
    try:
        ticket = fetch_ticket(ticket_key)
        print(f"[OK] Jira handshake for {ticket_key}:")
        print(json.dumps(ticket, indent=2, ensure_ascii=False)[:2000])
    except Exception as exc:
        print(f"[FAIL] {exc}")
        sys.exit(1)


if __name__ == "__main__":
    main()

"""
Deterministic Jira Cloud client. See architecture/jira_sop.md.
"""
import os
from pathlib import Path
from typing import Any, Dict

import requests
from requests.auth import HTTPBasicAuth


class JiraClientError(Exception):
    """Raised when the Jira REST API call fails."""


def load_env() -> None:
    """Load .env from the chapter root (does not override existing env)."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, value = line.partition("=")
                os.environ.setdefault(key.strip(), value.strip())


def flatten_adf(description: Any) -> str:
    """Flatten Jira ADF (nested dict) or plain string to plain text."""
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


def _walk_block(block: dict) -> str:
    block_type = block.get("type", "")
    lines = []
    for child in block.get("content", []):
        if child.get("type") == "text":
            lines.append(child.get("text", ""))
        else:
            lines.append(_walk_block(child))
    if block_type == "listItem":
        return "- " + " ".join(lines)
    if block_type == "heading":
        return "\n" + " ".join(lines)
    return "\n".join(lines)


def _extract_acceptance_criteria(description_text: str) -> str:
    """Best-effort: capture text after an 'Acceptance Criteria' marker."""
    if not description_text:
        return ""
    lower = description_text.lower()
    marker = lower.find("acceptance criteria")
    if marker == -1:
        return ""
    after = description_text[marker:]
    lines = after.splitlines()
    result = []
    for line in lines[1:]:
        if line.strip() == "":
            break
        result.append(line.strip())
    return "\n".join(result).strip()


def fetch_ticket(ticket_key: str, env: Dict[str, str] | None = None) -> Dict[str, str]:
    """Fetch and normalize a Jira issue. env: optional override dict (from settings)."""
    cfg = env if env is not None else os.environ
    base = (cfg.get("JIRA_BASE_URL", "") or "").rstrip("/")
    if not base:
        raise JiraClientError("Jira base URL is not configured.")
    email = cfg.get("JIRA_EMAIL", "")
    token = cfg.get("JIRA_API_TOKEN", "")
    if not email or not token:
        raise JiraClientError("Jira email and API token are required.")

    url = f"{base}/rest/api/3/issue/{ticket_key}"
    auth = HTTPBasicAuth(email, token)
    params = {"fields": "summary,description,status,issuetype"}
    try:
        resp = requests.get(url, auth=auth, params=params, timeout=20)
    except requests.RequestException as exc:
        raise JiraClientError(f"Could not reach Jira at {base}: {exc}") from exc

    if resp.status_code == 401:
        raise JiraClientError("Jira authentication failed. Check email and API token.")
    if resp.status_code == 404:
        raise JiraClientError(f"Jira ticket {ticket_key} not found.")
    if not resp.ok:
        raise JiraClientError(f"Jira API error {resp.status_code}: {resp.text[:300]}")

    fields = resp.json().get("fields", {})
    description = flatten_adf(fields.get("description"))
    return {
        "ticket_key": ticket_key,
        "summary": fields.get("summary", ""),
        "description": description,
        "acceptance_criteria": _extract_acceptance_criteria(description),
        "status": (fields.get("status") or {}).get("name", ""),
        "ticket_type": (fields.get("issuetype") or {}).get("name", ""),
    }

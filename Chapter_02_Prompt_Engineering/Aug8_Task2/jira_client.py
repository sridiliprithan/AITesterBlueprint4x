from typing import Any, Dict, Optional

import requests
from requests.auth import HTTPBasicAuth


class JiraClientError(Exception):
    """Raised when the Jira REST API call fails."""


def _build_issue_url(jira_url: str, ticket_key: str) -> str:
    base = jira_url.rstrip("/")
    return f"{base}/rest/api/3/issue/{ticket_key}"


def _extract_plain_text(description_field: Any) -> str:
    if not description_field:
        return ""
    if isinstance(description_field, str):
        return description_field
    if isinstance(description_field, dict):
        content = description_field.get("content", [])
        text_chunks = []
        for block in content:
            block_type = block.get("type")
            if block_type == "paragraph" or block_type == "heading":
                for child in block.get("content", []):
                    if child.get("type") == "text":
                        text_chunks.append(child.get("text", ""))
                if block_type == "heading":
                    text_chunks.append("\n")
            elif block_type == "listItem" or block_type == "bulletList" or block_type == "orderedList":
                text_chunks.append(_extract_plain_text(block))
            elif block_type == "codeBlock":
                text_chunks.append(_extract_plain_text(block))
            elif block_type == "table":
                text_chunks.append(_extract_plain_text(block))
            elif block_type == "tableRow":
                text_chunks.append(_extract_plain_text(block))
            elif block_type == "tableCell":
                text_chunks.append(_extract_plain_text(block))
        return "\n".join(text_chunks).strip()
    return str(description_field)


def _extract_acceptance_criteria(description_text: str) -> Optional[str]:
    if not description_text:
        return None
    lower = description_text.lower()
    if "acceptance criteria" not in lower:
        return None
    start = lower.index("acceptance criteria")
    after = description_text[start:]
    lines = after.splitlines()
    result_lines = []
    for line in lines[1:]:
        if line.strip() == "":
            break
        result_lines.append(line.strip())
    return "\n".join(result_lines).strip() or None


def fetch_ticket(ticket_key: str, config: Dict[str, Any]) -> Dict[str, str]:
    jira_url = config.get("jira_url", "").rstrip("/")
    if not jira_url:
        raise ValueError("Jira URL is not configured.")

    api_url = _build_issue_url(jira_url, ticket_key)
    auth = HTTPBasicAuth(config.get("jira_email"), config.get("jira_api_token"))
    params = {"fields": "summary,description"}
    try:
        response = requests.get(api_url, auth=auth, params=params, timeout=20)
    except requests.RequestException as exc:
        raise JiraClientError(f"Could not reach Jira at {api_url}: {exc}") from exc

    if response.status_code == 404:
        raise JiraClientError(f"Jira ticket {ticket_key} not found.")
    if response.status_code == 401:
        raise JiraClientError("Jira authentication failed. Check email and API token.")
    response.raise_for_status()

    issue = response.json()
    fields = issue.get("fields", {})
    summary = fields.get("summary", "")
    description = _extract_plain_text(fields.get("description"))
    acceptance_criteria = _extract_acceptance_criteria(description)
    return {
        "ticket_key": ticket_key,
        "summary": summary,
        "description": description,
        "acceptance_criteria": acceptance_criteria or "",
    }

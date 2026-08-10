import requests
from requests.auth import HTTPBasicAuth
from typing import Dict, Any, Optional


def _extract_plain_text(description_field: Any) -> str:
    if not description_field:
        return ""
    if isinstance(description_field, str):
        return description_field
    if isinstance(description_field, dict):
        content = description_field.get("content", [])
        text_chunks = []
        for block in content:
            if block.get("type") == "paragraph":
                for child in block.get("content", []):
                    if child.get("type") == "text":
                        text_chunks.append(child.get("text", ""))
        return "\n".join(text_chunks)
    return str(description_field)


def _extract_acceptance_criteria(description_text: str) -> Optional[str]:
    if not description_text:
        return None
    lower = description_text.lower()
    if "acceptance criteria" in lower:
        start = lower.index("acceptance criteria")
        after = description_text[start:]
        lines = after.splitlines()
        result_lines = []
        for line in lines[1:]:
            if line.strip() == "":
                break
            result_lines.append(line.strip())
        return "\n".join(result_lines).strip() or None
    return None


def fetch_ticket(ticket_key: str, config: Dict[str, Any]) -> Dict[str, str]:
    jira_url = config.get("jira_url", "").rstrip("/")
    if not jira_url:
        raise ValueError("Jira URL is not configured.")

    api_url = f"{jira_url}/rest/api/3/issue/{ticket_key}"
    auth = HTTPBasicAuth(config.get("jira_email"), config.get("jira_api_token"))
    params = {"fields": "summary,description"}
    response = requests.get(api_url, auth=auth, params=params, timeout=20)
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

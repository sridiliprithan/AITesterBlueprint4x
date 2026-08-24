"""
Orchestrator: Jira ticket -> anti-hallucination prompt -> GROQ -> Test Plan Markdown.

See architecture/test_plan_sop.md.
"""
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

from config_helpers import effective_env, load_env
from groq_client import call_groq
from jira_client import fetch_ticket

ANTI_HALLUCINATION_RULES = (
    "Anti-Hallucination Rules:\n"
    "- Use ONLY the Jira ticket content provided below. Do NOT invent features, APIs, error codes, UI elements, or behavior.\n"
    "- If information is missing or unclear, write \"Not specified\" instead of guessing.\n"
    "- Every test case must be traceable to the provided ticket content.\n"
    "- If a detail is inferred, label it explicitly as \"Inference (low confidence)\".\n"
)


def build_prompt(ticket: Dict[str, str]) -> str:
    # Keep the prompt compact: GROQ free tier is capped at 8000 TPM.
    description = ticket.get("description") or "Not specified"
    if len(description) > 4000:
        description = description[:4000] + "\n...[truncated]"
    acceptance = ticket.get("acceptance_criteria") or "Not specified"
    if len(acceptance) > 1000:
        acceptance = acceptance[:1000] + "\n...[truncated]"

    return f"""You are a Senior QA Architect with 15 years of experience writing enterprise-grade test plans.

{ANTI_HALLUCINATION_RULES}

Generate a complete, professional Test Plan in Markdown for the Jira ticket below. Cover positive, negative, validation, edge, and security scenarios. Use ONLY the ticket content as the source of truth.

Ticket Key: {ticket['ticket_key']}
Summary: {ticket['summary']}
Status: {ticket['status']}
Type: {ticket['ticket_type']}

Description:
{description}

Acceptance Criteria:
{acceptance}

The Test Plan MUST have these sections, in this order:
1. # Test Plan — {ticket['ticket_key']} (heading with ticket key)
2. Objective
3. Scope (In Scope / Out of Scope)
4. Test Strategy (Functional, Negative, Validation, Edge, Security, Regression)
5. Test Environment
6. Test Cases — a Markdown table with columns: | ID | Summary | Preconditions | Steps | Expected Result | Priority |
7. Risks & Mitigations
8. Entry Criteria / Exit Criteria

Output ONLY the Test Plan Markdown. No preamble, no commentary before or after."""


def generate_test_plan(ticket_key: str, settings: Dict[str, Any] | None = None) -> Dict[str, Any]:
    env = effective_env(settings)
    ticket = fetch_ticket(ticket_key, env=env)
    prompt = build_prompt(ticket)
    result = call_groq(prompt, env=env)
    return {
        "ticket_key": ticket_key,
        "summary": ticket["summary"],
        "test_plan_markdown": result["text"],
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "model": result["model"],
    }


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: py tools/test_plan_generator.py VWO-48")
        sys.exit(1)
    load_env()
    ticket_key = sys.argv[1]
    try:
        result = generate_test_plan(ticket_key)
        # Write to .tmp/ as UTF-8 (Windows console can't print all unicode).
        tmp_dir = Path(__file__).resolve().parent.parent / ".tmp"
        tmp_dir.mkdir(exist_ok=True)
        out_path = tmp_dir / f"test_plan_{ticket_key}.md"
        out_path.write_text(result["test_plan_markdown"], encoding="utf-8")
        print(f"[OK] Generated for {result['ticket_key']} using {result['model']}")
        print(f"[OK] Saved to {out_path}")
    except Exception as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

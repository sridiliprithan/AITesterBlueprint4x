import re
from pathlib import Path

import streamlit as st

import config_store
import jira_client
import llm_client

ANTI_HALLUCINATION_RULES = (
    "Anti-Hallucination Rules:\n"
    "- Use ONLY the Jira ticket details provided below. Do NOT invent features, APIs, error codes, UI elements, or behavior.\n"
    "- If information is missing or unclear, state \"Not specified\" instead of guessing.\n"
    "- Every test step and expected result must be traceable to the provided ticket content.\n"
    "- If a detail is inferred, label it explicitly as \"Inference (low confidence)\".\n"
)

FORMAT_INSTRUCTIONS = (
    "Output the test cases in the following EXACT enterprise-grade, Jira-ready format. "
    "Do not add any commentary, headings, or preamble before or after the test cases. "
    "Separate each test case with a blank line, a line containing only '---', and another blank line. "
    "Every test case MUST contain ALL of these fields in this order:\n"
    "Test Case ID: {ticket key}-TC-{sequential number, starting at 1}\n"
    "Summary: {concise behavior under test}\n"
    "Description: {what is being verified and why}\n"
    "Preconditions:\n"
    "  - {one precondition per line, each on its own line with two leading spaces and a dash}\n"
    "Test Steps:\n"
    "  1. {each step on its own numbered line}\n"
    "  2. {continue numbering}\n"
    "Expected Result:\n"
    "  - {one expected outcome per line, each on its own line with two leading spaces and a dash}\n"
    "Test Data:\n"
    "  - {specific input data or 'Not specified'}\n"
    "Priority: {High | Medium | Low}\n"
    "Type: {Functional | Negative | Validation | Regression | Security | Performance | Usability | API | Integration}\n"
    "Component: {specific component from the ticket}\n"
)


FORMAT_EXAMPLE = """Example of the EXACT format to follow (this is only a format reference — use the ticket content below, not this example's content):

Test Case ID: VWO-001
Summary: Successful authentication with valid credentials
Description: Verify that a registered user can log in to app.vwo.com using valid email and password credentials.
Preconditions:
  - The user has a valid VWO account.
  - The login page is accessible.
Test Steps:
  1. Navigate to https://app.vwo.com.
  2. Enter a valid registered email address.
  3. Enter the corresponding valid password.
  4. Click Sign In.
Expected Result:
  - The user is authenticated successfully.
  - The VWO dashboard loads without errors.
  - The user can access the account homepage.
Test Data:
  - Email: valid.user@example.com
  - Password: CorrectPassword123!
Priority: High
Type: Functional
Component: Authentication
"""


def parse_ticket_key(message: str) -> str:
    match = re.search(r"[A-Z][A-Z0-9]+-\d+", message)
    return match.group(0) if match else ""


def load_template() -> str:
    template_path = Path(__file__).resolve().parent / "templates" / "test_case_template.txt"
    if not template_path.exists():
        raise FileNotFoundError(f"Template not found: {template_path}")
    return template_path.read_text(encoding="utf-8")


def build_prompt(message: str, ticket_data: dict, template: str) -> str:
    return (
        "You are a Senior QA Engineer with 15 years of experience writing enterprise-grade, Jira-compatible test cases.\n\n"
        f"{FORMAT_INSTRUCTIONS}\n"
        f"{FORMAT_EXAMPLE}\n"
        f"{ANTI_HALLUCINATION_RULES}\n"
        "Generate a complete, thorough set of test cases covering the behavior below — positive, negative, "
        "validation, and edge cases. Use ONLY the Jira ticket content as the source of truth.\n\n"
        f"Ticket Key: {ticket_data.get('ticket_key')}\n"
        f"Summary: {ticket_data.get('summary')}\n"
        f"Description: {ticket_data.get('description')}\n"
        f"Acceptance Criteria: {ticket_data.get('acceptance_criteria') or 'Not available'}\n\n"
        f"Additional request: {message}\n\n"
        f"Reference structure (fill in the values, keep this layout):\n{template}"
    )



def append_chat(history: list, role: str, text: str) -> None:
    history.append({"role": role, "text": text})


def render_history(history: list) -> None:
    for entry in history:
        if entry["role"] == "user":
            st.markdown(f"**You:** {entry['text']}")
        else:
            st.markdown(f"**Assistant:** {entry['text']}")


st.set_page_config(page_title="RICE-POT Jira Test Case Generator", layout="wide")

config = config_store.load_config()
if "history" not in st.session_state:
    st.session_state.history = []

st.title("RICE-POT Jira Test Case Generator")
st.write("Use the Settings page to configure Jira and LLM provider details.")

if not config_store.is_complete_config(config):
    st.warning("Please configure Jira and LLM settings on the Settings page before generating test cases.")

user_input = st.text_input("Enter a Jira request (e.g. create test cases for QA-102)", key="user_input")
submit = st.button("Send")

if submit and user_input:
    append_chat(st.session_state.history, "user", user_input)
    ticket_key = parse_ticket_key(user_input)
    if not ticket_key:
        assistant_text = "Could not find a Jira ticket key in your request. Please provide a valid key like ABC-123."
        append_chat(st.session_state.history, "assistant", assistant_text)
    elif not config_store.is_complete_config(config):
        assistant_text = "Jira or LLM settings are incomplete. Please update them on the Settings page."
        append_chat(st.session_state.history, "assistant", assistant_text)
    else:
        try:
            ticket_data = jira_client.fetch_ticket(ticket_key, config)
            template = load_template()
            prompt = build_prompt(user_input, ticket_data, template)
            response = llm_client.generate(prompt, config)
            provider_label = "Ollama (fallback to Groq)" if response.get("fallback") else response["provider"]
            assistant_text = f"{response['text']}\n\n(Generated by {provider_label})"
            append_chat(st.session_state.history, "assistant", assistant_text)
        except Exception as exc:
            assistant_text = f"Error: {exc}"
            append_chat(st.session_state.history, "assistant", assistant_text)

render_history(st.session_state.history)

with st.expander("Current configuration summary"):
    provider = config.get("llm_provider", "ollama").lower()
    summary = {
        "Jira URL": config.get("jira_url"),
        "Jira Email": config.get("jira_email"),
        "LLM Provider": provider,
    }
    if provider == "groq":
        summary["Groq Model"] = config.get("groq_model_name")
    else:
        summary["Ollama URL"] = config.get("ollama_url")
        summary["Ollama Model"] = config.get("ollama_model_name")

    st.write(summary)

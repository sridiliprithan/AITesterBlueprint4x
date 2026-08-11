import streamlit as st

import config_store
import llm_client

config = config_store.load_config()

st.set_page_config(page_title="Settings - RICE-POT Jira Test Case Generator", layout="centered")

st.title("Settings")

st.subheader("Jira configuration")
jira_url = st.text_input("Jira Base URL", value=config.get("jira_url", ""))
jira_email = st.text_input("Jira Email ID", value=config.get("jira_email", ""))
jira_api_token = st.text_input("Jira API Token", value=config.get("jira_api_token", ""), type="password")

st.subheader("LLM provider")
llm_provider = st.radio(
    "LLM Provider",
    ["ollama", "groq"],
    index=0 if config.get("llm_provider", "ollama") == "ollama" else 1,
    horizontal=True,
    help="Ollama is the default. Groq is used only when selected here, or as a fallback when Ollama is unavailable.",
)

ollama_url = st.text_input("Ollama URL", value=config.get("ollama_url", "http://localhost:11434"))
ollama_model_name = st.text_input("Ollama Model Name", value=config.get("ollama_model_name", "gemma3:1b"))
groq_api_key = st.text_input("Groq API Key", value=config.get("groq_api_key", ""), type="password")
groq_model_name = st.text_input("Groq Model Name", value=config.get("groq_model_name", "llama-3.3-70b-versatile"))

if st.button("Save Settings"):
    config_store.save_config(
        {
            "jira_url": jira_url,
            "jira_email": jira_email,
            "jira_api_token": jira_api_token,
            "llm_provider": llm_provider,
            "ollama_url": ollama_url,
            "ollama_model_name": ollama_model_name,
            "groq_api_key": groq_api_key,
            "groq_model_name": groq_model_name,
        }
    )
    st.success("Settings saved successfully.")

st.markdown("---")
st.header("LLM Provider Test")
provider_test_prompt = st.text_area(
    "Test prompt",
    value="Generate one Jira-compatible test case for a ticket describing a login page with email and password fields.",
    height=120,
)

if st.button("Test LLM Provider"):
    test_config = {
        "llm_provider": llm_provider,
        "ollama_url": ollama_url,
        "ollama_model_name": ollama_model_name,
        "groq_api_key": groq_api_key,
        "groq_model_name": groq_model_name,
    }
    try:
        output = llm_client.generate(provider_test_prompt, test_config)
        provider_label = "Ollama (fallback to Groq)" if output.get("fallback") else output["provider"]
        st.success(f"Provider test succeeded via {provider_label}.")
        st.text_area("Provider output", value=output["text"], height=240)
    except Exception as exc:
        st.error(f"Provider test failed: {exc}")

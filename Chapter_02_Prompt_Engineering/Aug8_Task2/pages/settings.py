import streamlit as st

import config_store
import llm_client

config = config_store.load_config()

st.set_page_config(page_title="Settings - RICE-POT Jira Test Case Generator", layout="centered")

st.title("Settings")

with st.form("settings_form"):
    jira_url = st.text_input("Jira Base URL", value=config.get("jira_url", ""))
    jira_email = st.text_input("Jira Email ID", value=config.get("jira_email", ""))
    jira_api_token = st.text_input("Jira API Token", value=config.get("jira_api_token", ""), type="password")
    llm_provider = st.radio(
        "LLM Provider",
        ["ollama", "groq"],
        index=0 if config.get("llm_provider", "ollama") == "ollama" else 1,
        horizontal=True,
    )

    ollama_url = config.get("ollama_url", "http://localhost:11434")
    ollama_model_name = config.get("ollama_model_name", "gemma3:1b")
    groq_api_key = config.get("groq_api_key", "")
    groq_model_name = config.get("groq_model_name", "")

    if llm_provider == "ollama":
        st.info("Ollama requires a local server and model. Configure only OLLAMA_URL and OLLAMA_MODEL_NAME.")
        ollama_url = st.text_input("Ollama URL", value=ollama_url)
        ollama_model_name = st.text_input("Ollama Model Name", value=ollama_model_name)
        st.markdown("*Groq settings are hidden while Ollama is selected.*")
    else:
        st.info("Groq requires only an API key and model name. Configure only GROQ_API_KEY and GROQ_MODEL_NAME.")
        groq_api_key = st.text_input("Groq API Key", value=groq_api_key, type="password")
        groq_model_name = st.text_input("Groq Model Name", value=groq_model_name)
        st.markdown("*Ollama settings are hidden while Groq is selected.*")

    submitted = st.form_submit_button("Save Settings")

if submitted:
    config_to_save = {
        "jira_url": jira_url,
        "jira_email": jira_email,
        "jira_api_token": jira_api_token,
        "llm_provider": llm_provider,
    }

    if llm_provider == "groq":
        config_to_save["groq_api_key"] = groq_api_key
        config_to_save["groq_model_name"] = groq_model_name
        config_to_save["ollama_url"] = ""
        config_to_save["ollama_model_name"] = ""
    else:
        config_to_save["ollama_url"] = ollama_url
        config_to_save["ollama_model_name"] = ollama_model_name
        config_to_save["groq_api_key"] = ""
        config_to_save["groq_model_name"] = ""

    config_store.save_config(config_to_save)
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
        if llm_provider == "ollama":
            output = llm_client.call_ollama(provider_test_prompt, test_config)
            st.success("Ollama test succeeded.")
        else:
            output = llm_client.call_groq(provider_test_prompt, test_config)
            st.success("Groq test succeeded.")
        st.text_area("Provider output", value=output, height=240)
    except Exception as exc:
        st.error(f"Provider test failed: {exc}")

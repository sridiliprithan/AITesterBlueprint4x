import json
import os
from pathlib import Path
from typing import Any, Dict

from dotenv import load_dotenv

CONFIG_PATH = Path.home() / ".ricepot_testcase_generator_config.json"


def get_env_path() -> Path:
    """Locate the repository root .env by walking up from this module."""
    current = Path(__file__).resolve().parent
    while True:
        candidate = current / ".env"
        if candidate.exists():
            return candidate
        if current.parent == current:
            return Path.cwd() / ".env"
        current = current.parent


def load_env() -> None:
    env_path = get_env_path()
    load_dotenv(env_path)


def _env_defaults() -> Dict[str, str]:
    load_env()
    return {
        "jira_url": os.getenv("JIRA_URL", ""),
        "jira_email": os.getenv("JIRA_EMAIL", ""),
        "jira_api_token": os.getenv("JIRA_API_TOKEN", ""),
        "llm_provider": os.getenv("LLM_PROVIDER", "ollama"),
        "groq_api_key": os.getenv("GROQ_API_KEY", ""),
        "groq_model_name": os.getenv("GROQ_MODEL_NAME", "openai/gpt-oss-120b"),
        "ollama_url": os.getenv("OLLAMA_URL", "http://localhost:11434"),
        "ollama_model_name": os.getenv("OLLAMA_MODEL_NAME", "gemma3:1b"),
    }


def load_config() -> Dict[str, Any]:
    defaults = _env_defaults()
    if not CONFIG_PATH.exists():
        return defaults

    try:
        with open(CONFIG_PATH, "r", encoding="utf-8") as handle:
            data = json.load(handle)
        return {**defaults, **data}
    except (json.JSONDecodeError, OSError):
        return defaults


def save_config(config: Dict[str, Any]) -> None:
    provider = config.get("llm_provider", "ollama").lower()
    config_to_save = {
        "jira_url": config.get("jira_url", ""),
        "jira_email": config.get("jira_email", ""),
        "jira_api_token": config.get("jira_api_token", ""),
        "llm_provider": provider,
        # Keep both providers' credentials so Groq fallback stays available
        # when Ollama is the active provider.
        "groq_api_key": config.get("groq_api_key", ""),
        "groq_model_name": config.get("groq_model_name", ""),
        "ollama_url": config.get("ollama_url", "http://localhost:11434"),
        "ollama_model_name": config.get("ollama_model_name", "gemma3:1b"),
    }

    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(CONFIG_PATH, "w", encoding="utf-8") as handle:
        json.dump(config_to_save, handle, indent=2)


def is_complete_config(config: Dict[str, Any]) -> bool:
    provider = config.get("llm_provider", "ollama").lower()
    required = ["jira_url", "jira_email", "jira_api_token", "llm_provider"]

    if provider == "groq":
        required.extend(["groq_api_key", "groq_model_name"])
    else:
        required.extend(["ollama_url", "ollama_model_name"])

    return all(config.get(key) for key in required)

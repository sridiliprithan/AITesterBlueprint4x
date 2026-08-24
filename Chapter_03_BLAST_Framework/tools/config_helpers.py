"""
Shared config helpers: load .env + merge runtime settings (from the React app).
"""
import os
from pathlib import Path
from typing import Any, Dict


def load_env() -> None:
    """Load .env from the chapter root (does not override existing env)."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, _, value = line.partition("=")
                os.environ.setdefault(key.strip(), value.strip())


def effective_env(settings: Dict[str, Any] | None) -> Dict[str, str]:
    """Merge .env defaults with runtime settings (settings win)."""
    load_env()
    merged = dict(os.environ)
    if settings:
        for key in ("JIRA_EMAIL", "JIRA_BASE_URL", "JIRA_API_TOKEN",
                    "GROQ_API_KEY", "GROQ_MODEL_NAME"):
            if settings.get(key):
                merged[key] = str(settings[key])
    return merged

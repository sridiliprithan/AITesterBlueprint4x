"""
FastAPI backend: proxies Jira + GROQ, holds secrets server-side.

Endpoints:
  GET  /api/health              -> liveness + config presence
  GET  /api/config              -> which settings are saved (values masked)
  POST /api/config              -> save Jira + GROQ settings (masked echo)
  POST /api/generate-test-plan  -> fetch ticket + generate test plan
"""
import sys
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Allow tools/ imports when running from backend/.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools"))

from config_helpers import load_env  # noqa: E402
from test_plan_generator import generate_test_plan  # noqa: E402

APP_DIR = Path(__file__).resolve().parent
CONFIG_PATH = APP_DIR.parent / ".tmp" / "app_config.json"

load_env()

app = FastAPI(title="JIRA Test Plan Generator API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SETTING_KEYS = ("JIRA_EMAIL", "JIRA_BASE_URL", "JIRA_API_TOKEN", "GROQ_API_KEY", "GROQ_MODEL_NAME")
MASKED_KEYS = ("JIRA_API_TOKEN", "GROQ_API_KEY")


class SettingsPayload(BaseModel):
    JIRA_EMAIL: Optional[str] = None
    JIRA_BASE_URL: Optional[str] = None
    JIRA_API_TOKEN: Optional[str] = None
    GROQ_API_KEY: Optional[str] = None
    GROQ_MODEL_NAME: Optional[str] = None


class GenerateRequest(BaseModel):
    jira_ticket_key: str


def _load_saved_config() -> Dict[str, str]:
    if not CONFIG_PATH.exists():
        return {}
    import json

    try:
        return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return {}


def _save_config(data: Dict[str, str]) -> None:
    import json

    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")


def _mask(value: str) -> str:
    if not value:
        return ""
    if len(value) <= 8:
        return "*" * len(value)
    return value[:4] + "*" * (len(value) - 8) + value[-4:]


def _effective_settings() -> Dict[str, str]:
    """Saved config merged over .env; saved values win."""
    merged = {}
    import os

    for key in SETTING_KEYS:
        merged[key] = os.environ.get(key, "")
    merged.update(_load_saved_config())
    return merged


@app.get("/api/health")
def health() -> Dict[str, Any]:
    saved = _load_saved_config()
    return {
        "status": "ok",
        "config_complete": all(
            _effective_settings().get(k) for k in ("JIRA_EMAIL", "JIRA_BASE_URL", "JIRA_API_TOKEN", "GROQ_API_KEY")
        ),
        "model": _effective_settings().get("GROQ_MODEL_NAME", ""),
    }


@app.get("/api/config")
def get_config() -> Dict[str, Any]:
    cfg = _effective_settings()
    masked = {k: (_mask(cfg.get(k, "")) if k in MASKED_KEYS else cfg.get(k, "")) for k in SETTING_KEYS}
    return {"config": masked}


@app.post("/api/config")
def post_config(payload: SettingsPayload) -> Dict[str, Any]:
    data = _load_saved_config()
    changed = False
    for key in SETTING_KEYS:
        value = getattr(payload, key, None)
        if value is not None and value != "":
            data[key] = value.strip()
            changed = True
    if changed:
        _save_config(data)
    return {"status": "saved", "config": {k: (_mask(data.get(k, "")) if k in MASKED_KEYS else data.get(k, "")) for k in SETTING_KEYS}}


@app.post("/api/generate-test-plan")
def generate(payload: GenerateRequest) -> Dict[str, Any]:
    key = (payload.jira_ticket_key or "").strip().upper()
    if not key:
        raise HTTPException(status_code=400, detail="Jira ticket key is required.")
    settings = _effective_settings()
    try:
        result = generate_test_plan(key, settings=settings)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    return result

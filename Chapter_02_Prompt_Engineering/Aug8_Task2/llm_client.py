from typing import Any, Dict

import requests


class OllamaError(Exception):
    pass


class GroqError(Exception):
    pass


def _build_chat_payload(model: str, prompt: str) -> Dict[str, Any]:
    return {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
        "max_tokens": 4096,
    }


def _parse_chat_completion(response_json: Dict[str, Any]) -> str:
    choices = response_json.get("choices", [])
    if choices:
        first = choices[0]
        if isinstance(first, dict):
            message = first.get("message")
            if isinstance(message, dict):
                content = message.get("content")
                if content:
                    return content
    raise ValueError("Unable to parse chat completion response")


def call_ollama(prompt: str, config: Dict[str, Any]) -> str:
    base_url = config.get("ollama_url", "http://localhost:11434").rstrip("/")
    model = config.get("ollama_model_name", "gemma3:1b")
    endpoint = f"{base_url}/v1/chat/completions"
    payload = _build_chat_payload(model, prompt)
    try:
        response = requests.post(endpoint, json=payload, timeout=60)
    except requests.RequestException as exc:
        raise OllamaError(
            f"Could not reach Ollama at {endpoint}. Is the local server running? ({exc})"
        ) from exc
    if response.status_code == 404:
        raise OllamaError(
            f"Ollama model '{model}' not found. Verify the model is pulled locally."
        )
    response.raise_for_status()
    return _parse_chat_completion(response.json())


def call_groq(prompt: str, config: Dict[str, Any]) -> str:
    api_key = config.get("groq_api_key", "")
    if not api_key:
        raise ValueError("Groq API key is not configured.")
    model = config.get("groq_model_name", "openai/gpt-oss-120b")
    if not model:
        raise ValueError("Groq model name is not configured.")
    endpoint = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = _build_chat_payload(model, prompt)
    try:
        response = requests.post(endpoint, headers=headers, json=payload, timeout=60)
    except requests.RequestException as exc:
        raise GroqError(f"Could not reach Groq API: {exc}") from exc
    if response.status_code == 404:
        raise GroqError(f"Groq model '{model}' not found. Verify the Groq model name.")
    if response.status_code == 401:
        raise GroqError("Groq authentication failed. Check the API key.")
    response.raise_for_status()
    return _parse_chat_completion(response.json())


def generate(prompt: str, config: Dict[str, Any]) -> Dict[str, Any]:
    provider = config.get("llm_provider", "ollama").lower()

    if provider == "groq":
        try:
            text = call_groq(prompt, config)
        except Exception as exc:
            raise RuntimeError(f"Groq failed: {exc}") from exc
        return {"text": text.strip(), "provider": "groq", "error": None, "fallback": False}

    if provider == "ollama":
        try:
            text = call_ollama(prompt, config)
        except Exception as exc:
            groq_key = config.get("groq_api_key", "")
            if groq_key:
                try:
                    text = call_groq(prompt, config)
                    return {
                        "text": text.strip(),
                        "provider": "groq",
                        "error": None,
                        "fallback": True,
                    }
                except Exception as fallback_exc:
                    raise RuntimeError(
                        f"Ollama failed ({exc}) and Groq fallback failed ({fallback_exc})."
                    ) from fallback_exc
            raise RuntimeError(
                f"Ollama failed: {exc} (no Groq API key configured for fallback)"
            ) from exc
        return {"text": text.strip(), "provider": "ollama", "error": None, "fallback": False}

    raise ValueError(f"Unsupported LLM provider: {provider}")

import requests
from typing import Dict, Any, Optional


class OllamaError(Exception):
    pass


class GroqError(Exception):
    pass


def _parse_ollama_response(response_json: Dict[str, Any]) -> str:
    if "completion" in response_json:
        return response_json["completion"]
    choices = response_json.get("choices", [])
    if choices:
        first = choices[0]
        if isinstance(first, dict):
            if "message" in first and isinstance(first["message"], dict):
                return first["message"].get("content", "")
            return first.get("text", "")
    if "output" in response_json:
        output = response_json["output"]
        if isinstance(output, str):
            return output
    raise OllamaError("Unable to parse Ollama response")


def _parse_groq_response(response_json: Dict[str, Any]) -> str:
    if "output" in response_json and isinstance(response_json["output"], list):
        outputs = response_json["output"]
        if outputs and isinstance(outputs[0], dict):
            return outputs[0].get("content", "")
    if "text" in response_json:
        return response_json["text"]
    raise GroqError("Unable to parse Groq response")


def call_ollama(prompt: str, config: Dict[str, Any]) -> str:
    url = config.get("ollama_url", "http://localhost:11434").rstrip("/")
    model = config.get("ollama_model_name", "gemma3:1b")
    endpoint = f"{url}/v1/completions"
    payload = {
        "model": model,
        "input": prompt,
        "temperature": 0.2,
        "max_tokens": 800,
    }
    response = requests.post(endpoint, json=payload, timeout=60)
    response.raise_for_status()
    return _parse_ollama_response(response.json())


def call_groq(prompt: str, config: Dict[str, Any]) -> str:
    api_key = config.get("groq_api_key", "")
    if not api_key:
        raise ValueError("Groq API key is not configured.")
    model = config.get("groq_model_name", "gemma3")
    if not model:
        raise ValueError("Groq model name is not configured.")
    endpoint = f"https://api.groq.com/v1/models/{model}/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "prompt": prompt,
        "temperature": 0.2,
        "max_output_tokens": 800,
    }
    response = requests.post(endpoint, headers=headers, json=payload, timeout=60)
    if response.status_code == 404:
        raise GroqError(
            f"Model '{model}' not found at {endpoint}. Verify the Groq model name and API version."
        )
    response.raise_for_status()
    return _parse_groq_response(response.json())


def generate(prompt: str, config: Dict[str, Any]) -> Dict[str, Any]:
    provider = config.get("llm_provider", "ollama").lower()

    if provider == "ollama":
        try:
            text = call_ollama(prompt, config)
        except Exception as exc:
            raise RuntimeError(f"Ollama failed: {exc}") from exc
    elif provider == "groq":
        try:
            text = call_groq(prompt, config)
        except Exception as exc:
            raise RuntimeError(f"Groq failed: {exc}") from exc
    else:
        raise ValueError(f"Unsupported LLM provider: {provider}")

    return {"text": text.strip(), "provider": provider, "error": None}

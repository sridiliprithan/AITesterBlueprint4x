import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import config_store


class ConfigStoreTest(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.temp_path = Path(self.temp_dir.name)
        self.patch_config_path = mock.patch.object(
            config_store, "CONFIG_PATH", self.temp_path / "config.json"
        )
        self.patch_config_path.start()

    def tearDown(self):
        self.patch_config_path.stop()
        self.temp_dir.cleanup()

    def test_defaults_come_from_env(self):
        env_vars = {
            "JIRA_URL": "https://test.atlassian.net",
            "JIRA_EMAIL": "a@b.com",
            "JIRA_API_TOKEN": "token123",
            "GROQ_API_KEY": "gsk_abc",
            "OLLAMA_URL": "http://localhost:11434",
            "OLLAMA_MODEL_NAME": "gemma3:1b",
            "LLM_PROVIDER": "ollama",
        }
        with mock.patch.dict(os.environ, env_vars, clear=False):
            with mock.patch.object(config_store, "CONFIG_PATH", self.temp_path / "missing.json"):
                config = config_store.load_config()
        self.assertEqual(config["jira_url"], "https://test.atlassian.net")
        self.assertEqual(config["jira_email"], "a@b.com")
        self.assertEqual(config["ollama_model_name"], "gemma3:1b")

    def test_json_overrides_env(self):
        with mock.patch.dict(
            os.environ, {"JIRA_URL": "https://env.atlassian.net"}, clear=False
        ):
            config_path = self.temp_path / "config.json"
            config_path.write_text(json.dumps({"jira_url": "https://json.atlassian.net"}))
            with mock.patch.object(config_store, "CONFIG_PATH", config_path):
                config = config_store.load_config()
        self.assertEqual(config["jira_url"], "https://json.atlassian.net")

    def test_save_config_persists_provider_isolated_fields(self):
        config = {
            "jira_url": "https://test.atlassian.net",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
            "llm_provider": "ollama",
            "ollama_url": "http://localhost:11434",
            "ollama_model_name": "gemma3:1b",
            "groq_api_key": "",
            "groq_model_name": "",
        }
        config_store.save_config(config)
        saved = json.loads((config_store.CONFIG_PATH).read_text(encoding="utf-8"))
        self.assertEqual(saved["llm_provider"], "ollama")
        self.assertEqual(saved["ollama_model_name"], "gemma3:1b")
        self.assertEqual(saved["groq_api_key"], "")

    def test_save_config_groq_persists_groq_fields(self):
        config = {
            "jira_url": "https://test.atlassian.net",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
            "llm_provider": "groq",
            "groq_api_key": "gsk_abc",
            "groq_model_name": "openai/gpt-oss-120b",
        }
        config_store.save_config(config)
        saved = json.loads((config_store.CONFIG_PATH).read_text(encoding="utf-8"))
        self.assertEqual(saved["llm_provider"], "groq")
        self.assertEqual(saved["groq_api_key"], "gsk_abc")

    def test_save_config_ollama_keeps_groq_key_for_fallback(self):
        config = {
            "jira_url": "https://test.atlassian.net",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
            "llm_provider": "ollama",
            "ollama_url": "http://localhost:11434",
            "ollama_model_name": "gemma3:1b",
            "groq_api_key": "gsk_abc",
            "groq_model_name": "openai/gpt-oss-120b",
        }
        config_store.save_config(config)
        saved = json.loads((config_store.CONFIG_PATH).read_text(encoding="utf-8"))
        self.assertEqual(saved["llm_provider"], "ollama")
        self.assertEqual(saved["groq_api_key"], "gsk_abc")
        self.assertEqual(saved["groq_model_name"], "openai/gpt-oss-120b")
        self.assertEqual(saved["ollama_model_name"], "gemma3:1b")

    def test_is_complete_config_ollama(self):
        config = {
            "jira_url": "https://test.atlassian.net",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
            "llm_provider": "ollama",
            "ollama_url": "http://localhost:11434",
            "ollama_model_name": "gemma3:1b",
        }
        self.assertTrue(config_store.is_complete_config(config))

    def test_is_complete_config_incomplete(self):
        config = {
            "jira_url": "",
            "jira_email": "a@b.com",
            "jira_api_token": "",
            "llm_provider": "ollama",
            "ollama_url": "http://localhost:11434",
            "ollama_model_name": "gemma3:1b",
        }
        self.assertFalse(config_store.is_complete_config(config))

    def test_is_complete_config_groq(self):
        config = {
            "jira_url": "https://test.atlassian.net",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
            "llm_provider": "groq",
            "groq_api_key": "gsk_abc",
            "groq_model_name": "openai/gpt-oss-120b",
        }
        self.assertTrue(config_store.is_complete_config(config))


if __name__ == "__main__":
    unittest.main()

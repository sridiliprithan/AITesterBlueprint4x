import unittest
from unittest import mock

import llm_client


def _chat_completion(text):
    return {"choices": [{"message": {"content": text}}]}


class LlmClientTest(unittest.TestCase):
    def setUp(self):
        self.ollama_config = {
            "llm_provider": "ollama",
            "ollama_url": "http://localhost:11434",
            "ollama_model_name": "gemma3:1b",
        }
        self.groq_config = {
            "llm_provider": "groq",
            "groq_api_key": "gsk_abc",
            "groq_model_name": "openai/gpt-oss-120b",
        }

    @mock.patch("llm_client.requests.post")
    def test_call_ollama_parses_chat_completion(self, mock_post):
        mock_post.return_value = mock.Mock(
            status_code=200, json=lambda: _chat_completion("Generated TC-1")
        )
        text = llm_client.call_ollama("prompt", self.ollama_config)
        self.assertEqual(text, "Generated TC-1")

    @mock.patch("llm_client.requests.post")
    def test_call_groq_parses_chat_completion(self, mock_post):
        mock_post.return_value = mock.Mock(
            status_code=200, json=lambda: _chat_completion("Generated TC-2")
        )
        text = llm_client.call_groq("prompt", self.groq_config)
        self.assertEqual(text, "Generated TC-2")

    @mock.patch("llm_client.requests.post")
    def test_ollama_failure_falls_back_to_groq(self, mock_post):
        def side_effect(url, **kwargs):
            if "localhost" in url:
                raise llm_client.OllamaError("Ollama down")
            return mock.Mock(status_code=200, json=lambda: _chat_completion("Groq fallback"))

        mock_post.side_effect = side_effect
        config = {**self.ollama_config, "groq_api_key": "gsk_abc", "groq_model_name": "openai/gpt-oss-120b"}
        result = llm_client.generate("prompt", config)
        self.assertEqual(result["provider"], "groq")
        self.assertEqual(result["text"], "Groq fallback")
        self.assertTrue(result["fallback"])

    @mock.patch("llm_client.requests.post")
    def test_ollama_failure_without_groq_key_raises(self, mock_post):
        mock_post.side_effect = llm_client.OllamaError("Ollama down")
        with self.assertRaises(RuntimeError) as ctx:
            llm_client.generate("prompt", self.ollama_config)
        self.assertIn("Ollama", str(ctx.exception))

    @mock.patch("llm_client.requests.post")
    def test_groq_provider_never_calls_ollama(self, mock_post):
        mock_post.return_value = mock.Mock(
            status_code=200, json=lambda: _chat_completion("Groq text")
        )
        result = llm_client.generate("prompt", self.groq_config)
        self.assertEqual(result["provider"], "groq")
        self.assertEqual(result["text"], "Groq text")
        self.assertFalse(result["fallback"])
        url = mock_post.call_args[0][0]
        self.assertIn("groq.com", url)

    @mock.patch("llm_client.requests.post")
    def test_groq_401_raises(self, mock_post):
        response = mock.Mock(status_code=401, raise_for_status=mock.Mock(side_effect=Exception("401")))
        mock_post.return_value = response
        with self.assertRaises(llm_client.GroqError):
            llm_client.call_groq("prompt", self.groq_config)


if __name__ == "__main__":
    unittest.main()

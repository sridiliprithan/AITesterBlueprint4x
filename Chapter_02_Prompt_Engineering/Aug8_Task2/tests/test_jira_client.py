import unittest
from unittest import mock

from requests import HTTPError

import jira_client


def _adf_description():
    return {
        "type": "doc",
        "content": [
            {"type": "paragraph", "content": [{"type": "text", "text": "Login page with email and password."}]},
            {"type": "paragraph", "content": [{"type": "text", "text": "Acceptance Criteria:"}]},
            {"type": "bulletList", "content": [
                {"type": "listItem", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "User can log in with valid credentials"}]}]},
                {"type": "listItem", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "Error shown for invalid password"}]}]},
            ]},
        ],
    }


def _mock_response(status_code=200, json_data=None):
    response = mock.Mock()
    response.status_code = status_code
    response.json.return_value = json_data or {}
    if status_code >= 400:
        response.raise_for_status.side_effect = HTTPError(f"HTTP {status_code}")
    else:
        response.raise_for_status.return_value = None
    return response


class JiraClientTest(unittest.TestCase):
    def setUp(self):
        self.config = {
            "jira_url": "https://test.atlassian.net/",
            "jira_email": "a@b.com",
            "jira_api_token": "token123",
        }

    def test_build_issue_url(self):
        url = jira_client._build_issue_url("https://test.atlassian.net/", "QA-102")
        self.assertEqual(url, "https://test.atlassian.net/rest/api/3/issue/QA-102")

    @mock.patch("jira_client.requests.get")
    def test_fetch_ticket_adf_to_plain_text(self, mock_get):
        mock_get.return_value = _mock_response(
            json_data={
                "fields": {
                    "summary": "Implement login page",
                    "description": _adf_description(),
                }
            }
        )
        ticket = jira_client.fetch_ticket("QA-102", self.config)
        self.assertEqual(ticket["ticket_key"], "QA-102")
        self.assertEqual(ticket["summary"], "Implement login page")
        self.assertIn("Login page with email and password.", ticket["description"])

    @mock.patch("jira_client.requests.get")
    def test_acceptance_criteria_extracted(self, mock_get):
        description = "Feature: login\nAcceptance Criteria:\n- User can log in\n- Error shown for invalid password\n\nOther text"
        mock_get.return_value = _mock_response(
            json_data={"fields": {"summary": "s", "description": description}}
        )
        ticket = jira_client.fetch_ticket("QA-102", self.config)
        self.assertIn("User can log in", ticket["acceptance_criteria"])
        self.assertIn("Error shown for invalid password", ticket["acceptance_criteria"])

    @mock.patch("jira_client.requests.get")
    def test_missing_description_returns_empty(self, mock_get):
        mock_get.return_value = _mock_response(
            json_data={"fields": {"summary": "s", "description": None}}
        )
        ticket = jira_client.fetch_ticket("QA-102", self.config)
        self.assertEqual(ticket["description"], "")
        self.assertEqual(ticket["acceptance_criteria"], "")

    @mock.patch("jira_client.requests.get")
    def test_404_raises_client_error(self, mock_get):
        mock_get.return_value = _mock_response(status_code=404)
        with self.assertRaises(jira_client.JiraClientError) as ctx:
            jira_client.fetch_ticket("QA-102", self.config)
        self.assertIn("QA-102", str(ctx.exception))

    def test_missing_jira_url_raises(self):
        with self.assertRaises(ValueError):
            jira_client.fetch_ticket("QA-102", {"jira_url": ""})


if __name__ == "__main__":
    unittest.main()

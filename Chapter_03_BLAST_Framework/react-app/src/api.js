const API_BASE = "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const resp = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.detail || data.error || `Request failed (${resp.status})`);
  }
  return data;
}

export const getConfig = () => request("/api/config");
export const saveConfig = (payload) =>
  request("/api/config", { method: "POST", body: JSON.stringify(payload) });
export const generateTestPlan = (jiraTicketKey) =>
  request("/api/generate-test-plan", {
    method: "POST",
    body: JSON.stringify({ jira_ticket_key: jiraTicketKey }),
  });

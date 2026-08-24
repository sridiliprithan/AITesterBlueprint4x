import { useEffect, useState } from "react";
import { getConfig, saveConfig } from "./api";

const FIELDS = [
  { key: "JIRA_EMAIL", label: "Jira Email ID", placeholder: "you@company.com", type: "email" },
  { key: "JIRA_API_TOKEN", label: "Jira API Token", placeholder: "ATATT3...", type: "password" },
  { key: "JIRA_BASE_URL", label: "Jira Base URL", placeholder: "https://your-domain.atlassian.net/", type: "url" },
  { key: "GROQ_API_KEY", label: "GROQ API Key", placeholder: "gsk_...", type: "password" },
  { key: "GROQ_MODEL_NAME", label: "GROQ Model", placeholder: "openai/gpt-oss-120b", type: "text" },
];

export default function Settings() {
  const [form, setForm] = useState({});
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getConfig()
      .then(({ config }) => setForm(config))
      .catch((err) => setStatus({ type: "err", text: `Could not load config: ${err.message}` }))
      .finally(() => setLoading(false));
  }, []);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setStatus(null);
    try {
      const resp = await saveConfig(form);
      setForm(resp.config);
      setStatus({ type: "ok", text: "Settings saved. Tokens are stored server-side in .tmp/app_config.json." });
    } catch (err) {
      setStatus({ type: "err", text: err.message });
    }
  };

  return (
    <div>
      <div className="card">
        <h2>Jira &amp; GROQ Configuration</h2>
        <p className="meta" style={{ marginTop: 0 }}>
          Credentials are sent once to the local backend and persisted in <code>.tmp/app_config.json</code> — never in the browser.
          Fields you leave blank keep their current value.
        </p>

        {loading ? (
          <p className="meta">Loading saved config…</p>
        ) : (
          FIELDS.map(({ key, label, placeholder, type }) => (
            <div className="field" key={key}>
              <label>
                {label}{" "}
                <span>{key === "GROQ_MODEL_NAME" ? "(default openai/gpt-oss-120b)" : ""}</span>
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key] || ""}
                onChange={(e) => update(key, e.target.value)}
              />
            </div>
          ))
        )}

        <div className="row">
          <button className="btn" onClick={handleSave} disabled={loading}>
            Save Settings
          </button>
        </div>

        {status && <div className={`msg ${status.type}`}>{status.text}</div>}
      </div>
    </div>
  );
}

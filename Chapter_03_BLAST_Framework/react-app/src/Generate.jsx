import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { generateTestPlan } from "./api";

export default function Generate() {
  const [ticketKey, setTicketKey] = useState("");
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const key = ticketKey.trim().toUpperCase();
    if (!key) return;
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const result = await generateTestPlan(key);
      setPlan(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    const blob = new Blob([plan.test_plan_markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TestPlan_${plan.ticket_key}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plan.test_plan_markdown);
      alert("Test Plan copied to clipboard.");
    } catch {
      alert("Could not copy — clipboard access denied.");
    }
  };

  return (
    <div>
      <div className="card">
        <h2>Generate Test Plan from a Jira Ticket</h2>
        <form className="ticket-input" onSubmit={handleGenerate}>
          <input
            type="text"
            placeholder="Enter Jira ticket key, e.g. VWO-48 or KAN-6"
            value={ticketKey}
            onChange={(e) => setTicketKey(e.target.value)}
            disabled={loading}
          />
          <button className="btn" type="submit" disabled={loading || !ticketKey.trim()}>
            {loading ? (
              <>
                <span className="spinner" /> Generating…
              </>
            ) : (
              "Generate Test Plan"
            )}
          </button>
        </form>
        <p className="meta">
          The app fetches the ticket from Jira automatically, then asks GROQ ({plan?.model || "openai/gpt-oss-120b"}) for a full enterprise Test Plan.
        </p>

        {error && <div className="msg err">{error}</div>}
      </div>

      {plan && (
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 style={{ margin: 0 }}>
              Test Plan — {plan.ticket_key} <span className="meta">({plan.summary})</span>
            </h2>
            <div className="row">
              <button className="btn secondary" onClick={download}>
                Download .md
              </button>
              <button className="btn secondary" onClick={copy}>
                Copy
              </button>
            </div>
          </div>
          <p className="meta">
            Generated {new Date(plan.generated_at).toLocaleString()} · model {plan.model}
          </p>
          <div className="plan">
            <ReactMarkdown>{plan.test_plan_markdown}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import Settings from "./Settings";
import Generate from "./Generate";
import "./App.css";

export default function App() {
  const [tab, setTab] = useState("generate");

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>JIRA Test Plan Generator</h1>
          <p className="tagline">Fetch a Jira ticket &amp; auto-generate an enterprise Test Plan via GROQ</p>
        </div>
        <nav className="tabs">
          <button className={tab === "generate" ? "active" : ""} onClick={() => setTab("generate")}>
            Generate Test Plan
          </button>
          <button className={tab === "settings" ? "active" : ""} onClick={() => setTab("settings")}>
            Settings
          </button>
        </nav>
      </header>

      <main className="content">
        {tab === "settings" ? <Settings /> : <Generate />}
      </main>

      <footer className="app-footer">
        B.L.A.S.T. Framework · Chapter 03 · GROQ <code>openai/gpt-oss-120b</code> (FREE)
      </footer>
    </div>
  );
}

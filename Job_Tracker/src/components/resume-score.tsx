"use client";

import { useMemo, useState } from "react";
import { FileText, Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { scoreResume } from "@/lib/resume-score";
import { cn } from "@/lib/utils";

const SAMPLE_RESUME = `Dipsika — Senior QA Engineer
Bangalore, India · dipsika@email.com · linkedin.com/in/dipsika · +91 98765 43210

SUMMARY
QA engineer with 6 years of experience in manual and automation testing across e-commerce and fintech. Built Selenium and Playwright frameworks, drove CI/CD integration with Jenkins and GitHub Actions, and reduced production bug escape rate by 30%.

EXPERIENCE
Senior QA Engineer — Fintech Corp (2021–present)
- Designed a Selenium + Java + TestNG framework with Page Object Model, cutting regression time 50%.
- Led API testing with Postman and REST Assured; validated REST and SOAP services.
- Automated SQL data validation against PostgreSQL and MySQL.
- Introduced JMeter performance tests and Docker-based test environments.
- Practiced Agile and Scrum, BDD with Cucumber and Gherkin.

QA Engineer — Retail Inc (2018–2021)
- Performed functional, regression, and UAT testing across web and mobile (Appium).
- Wrote detailed test cases, test plans, and defect reports in JIRA and TestRail.
- Exploratory testing and cross-browser testing (Selenium Grid).

SKILLS
Java, Python, JavaScript, Selenium, Playwright, Cypress, Postman, REST Assured, SQL, MySQL, PostgreSQL, Jenkins, GitHub Actions, Docker, JMeter, k6, Git, JIRA, Agile, Scrum, BDD, Cucumber`;

export function ResumeScore() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const result = useMemo(() => (text.trim().length >= 50 ? scoreResume(text) : null), [text]);

  async function handleFile(file: File) {
    setFileName(file.name);
    const content = await file.text();
    setText(content.slice(0, 20000));
  }

  const score = result?.score ?? 0;
  const scoreColor = score >= 75 ? "var(--pass)" : score >= 50 ? "var(--warn)" : "var(--fail)";

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Resume check"
        title="Resume score"
        subtitle="Paste or upload your resume and see how well it covers QA recruiter keywords."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center transition hover:border-[var(--brand)]">
            <Upload size={20} color="var(--text-faint)" />
            <span className="text-[13px] font-medium">Upload resume (.txt / .md / .pdf-as-text)</span>
            <span className="text-[11.5px] text-[var(--text-faint)]">{fileName ?? "PDFs are read as raw text — paste if extraction looks odd"}</span>
            <input
              type="file"
              accept=".txt,.md,.text"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>

          <textarea
            rows={14}
            placeholder="…or paste your resume text here (min ~50 characters)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-[12px] leading-relaxed text-[var(--text)] outline-none focus:border-[var(--brand)]"
          />
          <button
            onClick={() => {
              setText(SAMPLE_RESUME);
              setFileName(null);
            }}
            className="flex items-center gap-1.5 self-start rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12.5px] text-[var(--text-dim)] hover:text-[var(--text)]"
          >
            <FileText size={13} /> Try sample resume
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {!result ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-faint)]">
              <FileText size={26} />
              <p className="m-0 text-[13px]">Your resume score appears here.</p>
            </div>
          ) : (
            <>
              {/* Score ring */}
              <div className="flex items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface-2)" strokeWidth="9" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={scoreColor} strokeWidth="9" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 42}
                      strokeDashoffset={2 * Math.PI * 42 * (1 - score / 100)}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-mono text-[26px] font-bold" style={{ color: scoreColor }}>{score}</div>
                    <div className="text-[10px] uppercase tracking-wide text-[var(--text-faint)]">/ 100</div>
                  </div>
                </div>
                <div className="flex-1 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                  <div className="mb-1 font-semibold text-[var(--text)]">
                    {score >= 75 ? "Strong QA resume" : score >= 50 ? "Decent — room to improve" : "Needs work"}
                  </div>
                  {result.hits.length} skills matched · {result.wordCount} words ·{" "}
                  {result.hasContact ? "contact ✓" : "no contact ✗"} · {result.hasSummary ? "summary ✓" : "no summary ✗"}
                </div>
              </div>

              {/* Group breakdown */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h3 className="mb-3 m-0 font-[var(--font-display)] text-[14px]">Coverage by category</h3>
                <div className="flex flex-col gap-2.5">
                  {result.byGroup.map((g) => (
                    <div key={g.group} className="grid grid-cols-[110px_1fr_40px] items-center gap-2.5">
                      <span className="text-[11.5px] text-[var(--text-dim)]">{g.group}</span>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                        <div
                          className={cn("h-full rounded-full", g.pct >= 50 ? "bg-[var(--pass)]" : g.pct > 0 ? "bg-[var(--warn)]" : "bg-[var(--fail)]")}
                          style={{ width: Math.max(g.pct, 2) + "%" }}
                        />
                      </div>
                      <span className="text-right font-mono text-[11px] text-[var(--text-faint)]">{g.covered}/{g.total}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggestions */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h3 className="mb-3 m-0 flex items-center gap-1.5 font-[var(--font-display)] text-[14px]">
                  <AlertTriangle size={14} color="var(--warn)" /> Suggestions
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--warn)]" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

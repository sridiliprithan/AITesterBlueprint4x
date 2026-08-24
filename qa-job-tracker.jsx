import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Columns3, GraduationCap, Users, Bell, Settings,
  Plus, X, Search, Calendar, Building2, MapPin, ExternalLink,
  Trash2, Pencil, CheckCircle2, Circle, Clock, TrendingUp, Mail,
  Phone, Star, ChevronRight, AlertTriangle, Sparkles, Link2,
  ChevronDown, Filter, ArrowUpRight, BadgeCheck, CircleDot,
} from "lucide-react";

/* ============================== STATIC DATA ============================== */

const STAGES = [
  { key: "backlog",   label: "Backlog",   hint: "queued",  dot: "var(--text-faint)" },
  { key: "applied",   label: "Applied",   hint: "queued",  dot: "var(--run)" },
  { key: "screening", label: "Screening", hint: "running", dot: "var(--run)" },
  { key: "interview", label: "Interview", hint: "running", dot: "var(--warn)" },
  { key: "offer",     label: "Offer",     hint: "passed",  dot: "var(--pass)" },
  { key: "rejected",  label: "Closed",    hint: "failed",  dot: "var(--fail)" },
];

const PRIORITIES = [
  { key: "high", label: "High", color: "var(--fail)" },
  { key: "med",  label: "Medium", color: "var(--warn)" },
  { key: "low",  label: "Low", color: "var(--text-faint)" },
];

const ROUND_TYPES = [
  "Screening Call",
  "Manual / Functional Round",
  "Automation / Coding Round",
  "System & Test Strategy Design",
  "Behavioral Round",
  "Final / Panel Round",
];

const ROUND_OUTCOMES = ["Scheduled", "Passed", "Did not pass", "Awaiting result"];

const QUESTION_BANK = [
  // Manual Testing & STLC
  { id: "q1", cat: "Manual Testing & STLC", q: "Walk through the STLC and where you'd insert risk-based prioritization." },
  { id: "q2", cat: "Manual Testing & STLC", q: "How do you decide between equivalence partitioning and boundary value analysis for a given input field?" },
  { id: "q3", cat: "Manual Testing & STLC", q: "Describe a defect you found that developers initially disputed. How did you make the case?" },
  { id: "q4", cat: "Manual Testing & STLC", q: "How do you scope exploratory testing sessions so they stay productive rather than random?" },
  { id: "q5", cat: "Manual Testing & STLC", q: "What's your process for writing a test case that a new teammate could execute without asking you questions?" },
  { id: "q6", cat: "Manual Testing & STLC", q: "How do you decide what NOT to test when a release timeline is compressed?" },
  // Automation Engineering
  { id: "q7", cat: "Automation Engineering", q: "How do you decide what belongs in the automation suite versus what stays manual?" },
  { id: "q8", cat: "Automation Engineering", q: "Explain the Page Object Model and a case where it broke down for you." },
  { id: "q9", cat: "Automation Engineering", q: "How do you handle flaky UI tests without just adding sleeps?" },
  { id: "q10", cat: "Automation Engineering", q: "Compare Selenium, Playwright, and Cypress for a project with heavy cross-browser needs." },
  { id: "q11", cat: "Automation Engineering", q: "How would you design a data-driven test framework from scratch?" },
  { id: "q12", cat: "Automation Engineering", q: "Describe how you've integrated automated tests into a CI/CD pipeline, including failure handling." },
  // API Testing
  { id: "q13", cat: "API Testing", q: "How do you approach testing an API you didn't write and have no documentation for?" },
  { id: "q14", cat: "API Testing", q: "What's the difference between contract testing and integration testing, and when would you use each?" },
  { id: "q15", cat: "API Testing", q: "How do you validate response schemas at scale across many endpoints?" },
  { id: "q16", cat: "API Testing", q: "Walk through testing an endpoint's error handling, not just its happy path." },
  { id: "q17", cat: "API Testing", q: "How do you manage authentication tokens and test data across an API test suite?" },
  { id: "q18", cat: "API Testing", q: "When would you reach for Postman versus a code-based framework like REST Assured?" },
  // SQL & Databases
  { id: "q19", cat: "SQL & Databases", q: "Write a query to find duplicate records in a table with a supposedly unique key." },
  { id: "q20", cat: "SQL & Databases", q: "How do you verify data integrity after an ETL or migration job runs?" },
  { id: "q21", cat: "SQL & Databases", q: "Explain how you'd test a system that writes to both a relational DB and a NoSQL store." },
  { id: "q22", cat: "SQL & Databases", q: "What's your approach to generating and cleaning up test data safely in a shared environment?" },
  { id: "q23", cat: "SQL & Databases", q: "How do joins help you validate data consistency across related tables?" },
  // Test Strategy & Framework Design
  { id: "q24", cat: "Test Strategy & Framework Design", q: "How would you design a test strategy for a system with no existing test coverage?" },
  { id: "q25", cat: "Test Strategy & Framework Design", q: "What does a healthy test pyramid look like for a microservices architecture, and how do you get a team there?" },
  { id: "q26", cat: "Test Strategy & Framework Design", q: "How do you decide what quality gates block a release versus what's advisory?" },
  { id: "q27", cat: "Test Strategy & Framework Design", q: "Describe how you'd introduce test ownership to a team that treats QA as a separate, siloed step." },
  { id: "q28", cat: "Test Strategy & Framework Design", q: "How do you measure whether your automation suite is actually reducing risk, not just running?" },
  // Agile & Process
  { id: "q29", cat: "Agile & Process", q: "How do you fit test design into a two-week sprint without becoming the bottleneck?" },
  { id: "q30", cat: "Agile & Process", q: "What does 'definition of done' mean for a story from a QA perspective?" },
  { id: "q31", cat: "Agile & Process", q: "How do you push back when a story is accepted without adequate test coverage?" },
  { id: "q32", cat: "Agile & Process", q: "Describe how you collaborate with product and design before code is even written." },
  // Behavioral
  { id: "q33", cat: "Behavioral", q: "Tell me about a time you disagreed with an engineer about whether something was a bug." },
  { id: "q34", cat: "Behavioral", q: "Describe a release that went wrong despite your testing. What did you change afterward?" },
  { id: "q35", cat: "Behavioral", q: "How do you handle being the person who has to say 'this isn't ready' close to a deadline?" },
  { id: "q36", cat: "Behavioral", q: "Tell me about a time you mentored someone on testing practices." },
];

const QUESTION_CATEGORIES = [...new Set(QUESTION_BANK.map((q) => q.cat))];

const SKILL_GROUPS = {
  "Automation Tools": ["Selenium", "Playwright", "Cypress", "Appium", "WebdriverIO", "TestNG", "JUnit", "PyTest"],
  "Languages": ["Java", "Python", "JavaScript", "TypeScript", "C#"],
  "API & Performance": ["Postman", "REST Assured", "SoapUI", "JMeter", "k6", "Gatling"],
  "Databases": ["SQL", "MySQL", "PostgreSQL", "MongoDB"],
  "CI/CD & Tooling": ["Jenkins", "GitHub Actions", "GitLab CI", "Docker", "Git", "JIRA", "TestRail", "Zephyr"],
  "Practices": ["Agile", "Scrum", "BDD", "Cucumber", "Gherkin", "Page Object Model", "Exploratory Testing",
    "Accessibility Testing", "Security Testing", "Cross-browser Testing", "Mobile Testing", "Contract Testing",
    "Performance Testing", "Regression Testing"],
};
const ALL_SKILLS = Object.values(SKILL_GROUPS).flat();

const CHECKLISTS = {
  "Screening Call": [
    "Read the JD line by line and note 3 keywords to weave into answers",
    "Prepare a 60-second walkthrough of your current role",
    "Have 2 questions ready about the team's test ownership model",
    "Confirm the role's testing scope (manual, automation, or both)",
  ],
  "Manual / Functional Round": [
    "Review STLC and defect life cycle terminology",
    "Prepare 2 stories of catching a high-impact bug",
    "Practice writing test cases live for a sample feature",
    "Review boundary value analysis and equivalence partitioning",
  ],
  "Automation / Coding Round": [
    "Review Selenium/Playwright/Cypress syntax for your strongest tool",
    "Practice writing a Page Object class from scratch",
    "Review handling of waits, retries, and flaky test mitigation",
    "Prepare to explain your framework's architecture end to end",
    "Review Git branching and PR workflow talking points",
  ],
  "System & Test Strategy Design": [
    "Practice structuring a test strategy: scope, risk, environments, data, exit criteria",
    "Review the test pyramid and how you'd apply it to a real system",
    "Prepare an example of introducing quality gates to a pipeline",
    "Think through how you'd test a system with no existing coverage",
  ],
  "Behavioral Round": [
    "Prepare 3 STAR stories: a disagreement, a failure, a mentoring moment",
    "Review the company's engineering values or blog posts",
    "Prepare 2 thoughtful questions about team culture",
  ],
  "Final / Panel Round": [
    "Prepare a concise narrative connecting your last 2 roles to this one",
    "Review compensation expectations and any negotiation points",
    "Prepare closing questions about next steps and timeline",
  ],
};

const DEFAULT_DATA = {
  applications: [],
  contacts: [],
  userSkills: [],
  questionProgress: {}, // id -> { practiced: bool, confidence: 0-3 }
  checklistProgress: {}, // "roundType::item" -> bool
  seq: 0,
};

const STORAGE_KEY = "qa-tracker-state";

/* ============================== HELPERS ============================== */

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function fmtDate(d) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
function daysFromToday(d) {
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dt = new Date(d + "T00:00:00");
  return Math.round((dt - today) / 86400000);
}
function stageMeta(key) {
  return STAGES.find((s) => s.key === key) || STAGES[0];
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/* ============================== APP ============================== */

export default function App() {
  const [data, setData] = useState(DEFAULT_DATA);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("dashboard");
  const [drawerAppId, setDrawerAppId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res && res.value) {
          const parsed = JSON.parse(res.value);
          setData({ ...DEFAULT_DATA, ...parsed });
        }
      } catch (e) {
        // no saved state yet — start fresh
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.error("Save failed", e);
      }
    })();
  }, [data, loaded]);

  const applications = data.applications;

  function addApplication(app) {
    setData((prev) => {
      const seq = prev.seq + 1;
      const newApp = {
        id: uid(),
        qaId: "TP-" + String(seq).padStart(3, "0"),
        company: "",
        role: "",
        location: "",
        salary: "",
        jdUrl: "",
        jdText: "",
        priority: "med",
        stage: "backlog",
        appliedDate: "",
        nextActionDate: "",
        resumeVersion: "",
        notes: [],
        interviews: [],
        createdAt: todayISO(),
        ...app,
      };
      return { ...prev, seq, applications: [...prev.applications, newApp] };
    });
  }
  function updateApplication(id, patch) {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }
  function deleteApplication(id) {
    setData((prev) => ({ ...prev, applications: prev.applications.filter((a) => a.id !== id) }));
    if (drawerAppId === id) setDrawerAppId(null);
  }
  function addNote(id, text) {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, notes: [{ id: uid(), text, date: todayISO() }, ...a.notes] } : a
      ),
    }));
  }
  function addInterview(id, round) {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === id ? { ...a, interviews: [...a.interviews, { id: uid(), ...round }] } : a
      ),
    }));
  }
  function updateInterview(appId, interviewId, patch) {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId
          ? { ...a, interviews: a.interviews.map((iv) => (iv.id === interviewId ? { ...iv, ...patch } : iv)) }
          : a
      ),
    }));
  }
  function deleteInterview(appId, interviewId) {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? { ...a, interviews: a.interviews.filter((iv) => iv.id !== interviewId) } : a
      ),
    }));
  }
  function addContact(contact) {
    setData((prev) => ({ ...prev, contacts: [...prev.contacts, { id: uid(), ...contact }] }));
  }
  function updateContact(id, patch) {
    setData((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }
  function deleteContact(id) {
    setData((prev) => ({ ...prev, contacts: prev.contacts.filter((c) => c.id !== id) }));
  }
  function toggleSkill(skill) {
    setData((prev) => ({
      ...prev,
      userSkills: prev.userSkills.includes(skill)
        ? prev.userSkills.filter((s) => s !== skill)
        : [...prev.userSkills, skill],
    }));
  }
  function setQuestionProgress(id, patch) {
    setData((prev) => ({
      ...prev,
      questionProgress: { ...prev.questionProgress, [id]: { ...prev.questionProgress[id], ...patch } },
    }));
  }
  function toggleChecklistItem(key) {
    setData((prev) => ({
      ...prev,
      checklistProgress: { ...prev.checklistProgress, [key]: !prev.checklistProgress[key] },
    }));
  }

  const drawerApp = applications.find((a) => a.id === drawerAppId) || null;

  const NAV = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "pipeline", label: "Pipeline", icon: Columns3 },
    { key: "prep", label: "Prep Hub", icon: GraduationCap },
    { key: "contacts", label: "Contacts", icon: Users },
    { key: "reminders", label: "Reminders", icon: Bell },
    { key: "profile", label: "Skill Profile", icon: Settings },
  ];

  return (
    <div className="shell">
      <GlobalStyle />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">TP</div>
          <div className="brand-text">
            <div className="brand-name">TestPath</div>
            <div className="brand-sub">QA job pipeline</div>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={"nav-item" + (view === n.key ? " active" : "")}
              onClick={() => setView(n.key)}
            >
              <n.icon size={17} strokeWidth={2} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <button className="btn btn-primary sidebar-add" onClick={() => setShowAddModal(true)}>
          <Plus size={16} /> Log application
        </button>
        <div className="sidebar-foot">
          <CircleDot size={13} />
          <span>{applications.length} tracked · local run</span>
        </div>
      </aside>

      <main className="main">
        {view === "dashboard" && (
          <Dashboard
            applications={applications}
            onOpen={(id) => setDrawerAppId(id)}
            onAdd={() => setShowAddModal(true)}
          />
        )}
        {view === "pipeline" && (
          <Pipeline
            applications={applications}
            onOpen={(id) => setDrawerAppId(id)}
            onMove={(id, stage) => updateApplication(id, { stage })}
            onAdd={() => setShowAddModal(true)}
          />
        )}
        {view === "prep" && (
          <PrepHub
            questionProgress={data.questionProgress}
            setQuestionProgress={setQuestionProgress}
            checklistProgress={data.checklistProgress}
            toggleChecklistItem={toggleChecklistItem}
            userSkills={data.userSkills}
            applications={applications}
          />
        )}
        {view === "contacts" && (
          <Contacts
            contacts={data.contacts}
            applications={applications}
            addContact={addContact}
            updateContact={updateContact}
            deleteContact={deleteContact}
          />
        )}
        {view === "reminders" && (
          <Reminders applications={applications} onOpen={(id) => setDrawerAppId(id)} />
        )}
        {view === "profile" && <SkillProfile userSkills={data.userSkills} toggleSkill={toggleSkill} />}
      </main>

      {drawerApp && (
        <ApplicationDrawer
          app={drawerApp}
          onClose={() => setDrawerAppId(null)}
          onUpdate={(patch) => updateApplication(drawerApp.id, patch)}
          onDelete={() => deleteApplication(drawerApp.id)}
          onAddNote={(text) => addNote(drawerApp.id, text)}
          onAddInterview={(round) => addInterview(drawerApp.id, round)}
          onUpdateInterview={(ivId, patch) => updateInterview(drawerApp.id, ivId, patch)}
          onDeleteInterview={(ivId) => deleteInterview(drawerApp.id, ivId)}
          userSkills={data.userSkills}
        />
      )}

      {showAddModal && (
        <AddApplicationModal onClose={() => setShowAddModal(false)} onSave={(app) => { addApplication(app); setShowAddModal(false); }} />
      )}
    </div>
  );
}

/* ============================== DASHBOARD ============================== */

function Dashboard({ applications, onOpen, onAdd }) {
  const active = applications.filter((a) => a.stage !== "backlog");
  const totalApplied = active.length;
  const counts = Object.fromEntries(STAGES.map((s) => [s.key, applications.filter((a) => a.stage === s.key).length]));
  const beyondApplied = counts.screening + counts.interview + counts.offer + counts.rejected;
  const reachedInterview = counts.interview + counts.offer;
  const responseRate = totalApplied ? Math.round((beyondApplied / totalApplied) * 100) : 0;
  const interviewRate = totalApplied ? Math.round((reachedInterview / totalApplied) * 100) : 0;
  const offerRate = totalApplied ? Math.round((counts.offer / totalApplied) * 100) : 0;

  const funnelStages = ["applied", "screening", "interview", "offer"];
  const funnelMax = Math.max(1, ...funnelStages.map((s) => counts[s]));

  const upcoming = useMemo(() => buildReminders(applications).slice(0, 5), [applications]);

  return (
    <div className="view">
      <ViewHeader
        eyebrow="Run summary"
        title="Dashboard"
        subtitle="Where your search stands right now."
        action={
          <button className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} /> Log application
          </button>
        }
      />

      <div className="run-strip">
        {STAGES.filter((s) => s.key !== "backlog").map((s) => {
          const c = counts[s.key];
          const pct = totalApplied ? Math.max(4, Math.round((c / totalApplied) * 100)) : 0;
          return (
            <div key={s.key} className="run-seg" style={{ flexGrow: c || 0.001 }} title={s.label + ": " + c}>
              <span className="run-seg-dot" style={{ background: s.dot }} />
              <span className="run-seg-label">{s.label}</span>
              <span className="run-seg-count">{c}</span>
            </div>
          );
        })}
        {totalApplied === 0 && <div className="run-empty">No applications logged yet — the pipeline is idle.</div>}
      </div>

      <div className="stat-grid">
        <StatCard label="Total applied" value={totalApplied} icon={Building2} />
        <StatCard label="Response rate" value={responseRate + "%"} icon={TrendingUp} tone="run" />
        <StatCard label="Interview rate" value={interviewRate + "%"} icon={Sparkles} tone="warn" />
        <StatCard label="Offer rate" value={offerRate + "%"} icon={BadgeCheck} tone="pass" />
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>Pipeline funnel</h3>
            <span className="panel-note">applied → screening → interview → offer</span>
          </div>
          {totalApplied === 0 ? (
            <EmptyState
              icon={Columns3}
              title="No data to chart yet"
              body="Log your first application to see the funnel take shape."
            />
          ) : (
            <div className="funnel">
              {funnelStages.map((key) => {
                const meta = stageMeta(key);
                const c = counts[key];
                const width = Math.max(6, Math.round((c / funnelMax) * 100));
                return (
                  <div className="funnel-row" key={key}>
                    <span className="funnel-label">{meta.label}</span>
                    <div className="funnel-track">
                      <div className="funnel-fill" style={{ width: width + "%", background: meta.dot }} />
                    </div>
                    <span className="funnel-count mono">{c}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Upcoming &amp; overdue</h3>
            <span className="panel-note">next actions</span>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState icon={Bell} title="Nothing due" body="Follow-ups and interview dates will surface here." compact />
          ) : (
            <ul className="reminder-mini-list">
              {upcoming.map((r) => (
                <li key={r.key} className="reminder-mini" onClick={() => onOpen(r.appId)}>
                  <span className={"rm-badge" + (r.overdue ? " rm-overdue" : "")}>
                    {r.overdue ? "Overdue" : r.days === 0 ? "Today" : "In " + r.days + "d"}
                  </span>
                  <div className="rm-body">
                    <div className="rm-title">{r.title}</div>
                    <div className="rm-sub mono">{fmtDate(r.date)}</div>
                  </div>
                  <ChevronRight size={14} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className={"stat-card" + (tone ? " tone-" + tone : "")}>
      <div className="stat-icon"><Icon size={16} /></div>
      <div className="stat-value mono">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

/* ============================== PIPELINE (KANBAN) ============================== */

function Pipeline({ applications, onOpen, onMove, onAdd }) {
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dragOverStage, setDragOverStage] = useState(null);

  const filtered = applications.filter((a) => {
    const matchesQuery =
      !query ||
      a.company.toLowerCase().includes(query.toLowerCase()) ||
      a.role.toLowerCase().includes(query.toLowerCase());
    const matchesPriority = priorityFilter === "all" || a.priority === priorityFilter;
    return matchesQuery && matchesPriority;
  });

  return (
    <div className="view">
      <ViewHeader
        eyebrow="Pipeline"
        title="Application board"
        subtitle="Drag a card to move it through the pipeline."
        action={
          <button className="btn btn-primary" onClick={onAdd}>
            <Plus size={16} /> Log application
          </button>
        }
      />

      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input placeholder="Search company or role…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="filter-chips">
          <span className="filter-label"><Filter size={13} /> Priority</span>
          {["all", "high", "med", "low"].map((p) => (
            <button
              key={p}
              className={"chip" + (priorityFilter === p ? " chip-active" : "")}
              onClick={() => setPriorityFilter(p)}
            >
              {p === "all" ? "All" : PRIORITIES.find((x) => x.key === p).label}
            </button>
          ))}
        </div>
      </div>

      <div className="board">
        {STAGES.map((stage) => {
          const cards = filtered.filter((a) => a.stage === stage.key);
          return (
            <div
              key={stage.key}
              className={"column" + (dragOverStage === stage.key ? " column-over" : "")}
              onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.key); }}
              onDragLeave={() => setDragOverStage((cur) => (cur === stage.key ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                if (id) onMove(id, stage.key);
                setDragOverStage(null);
              }}
            >
              <div className="column-head">
                <span className="column-dot" style={{ background: stage.dot }} />
                <span className="column-title">{stage.label}</span>
                <span className="column-count mono">{cards.length}</span>
              </div>
              <div className="column-body">
                {cards.length === 0 && <div className="column-empty">Drop here</div>}
                {cards.map((a) => (
                  <div
                    key={a.id}
                    className="job-card"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}
                    onClick={() => onOpen(a.id)}
                  >
                    <div className="job-card-top">
                      <span className="job-id mono">{a.qaId}</span>
                      <span className="priority-dot" style={{ background: PRIORITIES.find((p) => p.key === a.priority)?.color }} />
                    </div>
                    <div className="job-role">{a.role || "Untitled role"}</div>
                    <div className="job-company"><Building2 size={12} /> {a.company || "Unknown company"}</div>
                    {a.location && <div className="job-meta"><MapPin size={11} /> {a.location}</div>}
                    {a.interviews?.length > 0 && (
                      <div className="job-meta"><Sparkles size={11} /> {a.interviews.length} round{a.interviews.length > 1 ? "s" : ""} logged</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================== APPLICATION DRAWER ============================== */

function ApplicationDrawer({ app, onClose, onUpdate, onDelete, onAddNote, onAddInterview, onUpdateInterview, onDeleteInterview, userSkills }) {
  const [tab, setTab] = useState("details");
  const [noteText, setNoteText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <div className="drawer-id mono">{app.qaId}</div>
            <input
              className="drawer-title-input"
              value={app.role}
              placeholder="Role title"
              onChange={(e) => onUpdate({ role: e.target.value })}
            />
            <input
              className="drawer-sub-input"
              value={app.company}
              placeholder="Company"
              onChange={(e) => onUpdate({ company: e.target.value })}
            />
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="drawer-stage-row">
          <span className="field-label">Stage</span>
          <select value={app.stage} onChange={(e) => onUpdate({ stage: e.target.value })}>
            {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <span className="field-label">Priority</span>
          <select value={app.priority} onChange={(e) => onUpdate({ priority: e.target.value })}>
            {PRIORITIES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
          </select>
        </div>

        <div className="tabs">
          {["details", "interviews", "notes", "skill match"].map((t) => (
            <button key={t} className={"tab" + (tab === t ? " tab-active" : "")} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}
              {t === "interviews" && app.interviews.length > 0 && <span className="tab-count">{app.interviews.length}</span>}
              {t === "notes" && app.notes.length > 0 && <span className="tab-count">{app.notes.length}</span>}
            </button>
          ))}
        </div>

        <div className="drawer-body">
          {tab === "details" && (
            <div className="form-grid">
              <Field label="Location">
                <input value={app.location} onChange={(e) => onUpdate({ location: e.target.value })} placeholder="Remote / City" />
              </Field>
              <Field label="Salary / range">
                <input value={app.salary} onChange={(e) => onUpdate({ salary: e.target.value })} placeholder="$—" />
              </Field>
              <Field label="Applied date">
                <input type="date" value={app.appliedDate} onChange={(e) => onUpdate({ appliedDate: e.target.value })} />
              </Field>
              <Field label="Next action date">
                <input type="date" value={app.nextActionDate} onChange={(e) => onUpdate({ nextActionDate: e.target.value })} />
              </Field>
              <Field label="Job description link">
                <input value={app.jdUrl} onChange={(e) => onUpdate({ jdUrl: e.target.value })} placeholder="https://…" />
              </Field>
              <Field label="Resume version used">
                <input value={app.resumeVersion} onChange={(e) => onUpdate({ resumeVersion: e.target.value })} placeholder="e.g. SDET_v3.pdf" />
              </Field>
              <div className="field field-full">
                <span className="field-label">Job description text (used for skill match)</span>
                <textarea rows={5} value={app.jdText} onChange={(e) => onUpdate({ jdText: e.target.value })} placeholder="Paste the JD here to run a skill-gap check…" />
              </div>
              {app.jdUrl && (
                <a className="jd-link" href={app.jdUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={13} /> Open job posting
                </a>
              )}
              {!confirmDelete ? (
                <button className="btn btn-danger-ghost" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={14} /> Delete application
                </button>
              ) : (
                <div className="confirm-row">
                  <span>Delete this application permanently?</span>
                  <button className="btn btn-danger" onClick={onDelete}>Delete</button>
                  <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </div>
              )}
            </div>
          )}

          {tab === "interviews" && (
            <InterviewTab
              interviews={app.interviews}
              onAdd={onAddInterview}
              onUpdate={onUpdateInterview}
              onDelete={onDeleteInterview}
            />
          )}

          {tab === "notes" && (
            <div className="notes-tab">
              <div className="note-input-row">
                <textarea rows={2} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log a call, feedback, or reminder…" />
                <button
                  className="btn btn-primary"
                  onClick={() => { if (noteText.trim()) { onAddNote(noteText.trim()); setNoteText(""); } }}
                >
                  Add
                </button>
              </div>
              {app.notes.length === 0 ? (
                <EmptyState icon={Pencil} title="No notes yet" body="Track calls, feedback, and reminders here." compact />
              ) : (
                <ul className="note-list">
                  {app.notes.map((n) => (
                    <li key={n.id} className="note-item">
                      <span className="note-date mono">{fmtDate(n.date)}</span>
                      <span className="note-text">{n.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === "skill match" && <SkillMatch jdText={app.jdText} userSkills={userSkills} />}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {children}
    </div>
  );
}

function InterviewTab({ interviews, onAdd, onUpdate, onDelete }) {
  const [type, setType] = useState(ROUND_TYPES[0]);
  const [date, setDate] = useState("");
  const [interviewer, setInterviewer] = useState("");

  return (
    <div className="interview-tab">
      <div className="add-interview-row">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {ROUND_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input placeholder="Interviewer (optional)" value={interviewer} onChange={(e) => setInterviewer(e.target.value)} />
        <button
          className="btn btn-primary"
          onClick={() => {
            onAdd({ type, date, interviewer, outcome: "Scheduled", notes: "" });
            setDate(""); setInterviewer("");
          }}
        >
          <Plus size={14} /> Add round
        </button>
      </div>

      {interviews.length === 0 ? (
        <EmptyState icon={Sparkles} title="No rounds logged" body="Add each interview round as it's scheduled to track progress." compact />
      ) : (
        <ul className="round-list">
          {interviews.slice().sort((a, b) => (a.date > b.date ? 1 : -1)).map((iv) => (
            <li key={iv.id} className="round-item">
              <div className="round-top">
                <span className="round-type">{iv.type}</span>
                <button className="icon-btn small" onClick={() => onDelete(iv.id)}><Trash2 size={13} /></button>
              </div>
              <div className="round-meta-row">
                <span className="mono">{fmtDate(iv.date) }</span>
                {iv.interviewer && <span>· {iv.interviewer}</span>}
                <select value={iv.outcome} onChange={(e) => onUpdate(iv.id, { outcome: e.target.value })} className="outcome-select">
                  {ROUND_OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <textarea
                className="round-notes"
                rows={2}
                placeholder="Feedback / talking points…"
                value={iv.notes}
                onChange={(e) => onUpdate(iv.id, { notes: e.target.value })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SkillMatch({ jdText, userSkills }) {
  const result = useMemo(() => {
    const text = (jdText || "").toLowerCase();
    if (!text.trim()) return null;
    const mentioned = ALL_SKILLS.filter((s) => text.includes(s.toLowerCase()));
    const matched = mentioned.filter((s) => userSkills.includes(s));
    const gaps = mentioned.filter((s) => !userSkills.includes(s));
    return { matched, gaps, mentioned };
  }, [jdText, userSkills]);

  if (!jdText || !jdText.trim()) {
    return <EmptyState icon={Link2} title="No job description yet" body="Paste the JD text in the Details tab to run a skill-gap check." compact />;
  }
  if (!result || result.mentioned.length === 0) {
    return <EmptyState icon={Search} title="No known skills detected" body="The JD doesn't mention terms from the skill dictionary. Try pasting the full requirements section." compact />;
  }
  return (
    <div className="skill-match">
      <div className="match-score">
        <div className="match-score-num mono">{result.matched.length}/{result.mentioned.length}</div>
        <div className="match-score-label">skills mentioned in this JD that you already have</div>
      </div>
      {result.gaps.length > 0 && (
        <>
          <div className="skill-section-label">Gaps to close before applying / interviewing</div>
          <div className="chip-row">
            {result.gaps.map((s) => <span key={s} className="chip chip-fail">{s}</span>)}
          </div>
        </>
      )}
      {result.matched.length > 0 && (
        <>
          <div className="skill-section-label">Already covered</div>
          <div className="chip-row">
            {result.matched.map((s) => <span key={s} className="chip chip-pass">{s}</span>)}
          </div>
        </>
      )}
    </div>
  );
}

/* ============================== ADD APPLICATION MODAL ============================== */

function AddApplicationModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    company: "", role: "", location: "", salary: "", jdUrl: "",
    priority: "med", stage: "backlog", appliedDate: "", nextActionDate: "",
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Log application</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="form-grid">
          <Field label="Company"><input autoFocus value={form.company} onChange={set("company")} placeholder="Acme Corp" /></Field>
          <Field label="Role"><input value={form.role} onChange={set("role")} placeholder="SDET II" /></Field>
          <Field label="Location"><input value={form.location} onChange={set("location")} placeholder="Remote" /></Field>
          <Field label="Salary / range"><input value={form.salary} onChange={set("salary")} placeholder="$—" /></Field>
          <Field label="Job description link"><input value={form.jdUrl} onChange={set("jdUrl")} placeholder="https://…" /></Field>
          <Field label="Stage">
            <select value={form.stage} onChange={set("stage")}>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select value={form.priority} onChange={set("priority")}>
              {PRIORITIES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Applied date"><input type="date" value={form.appliedDate} onChange={set("appliedDate")} /></Field>
          <Field label="Next action date"><input type="date" value={form.nextActionDate} onChange={set("nextActionDate")} /></Field>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!form.company.trim() || !form.role.trim()}
            onClick={() => onSave(form)}
          >
            <Plus size={15} /> Save application
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================== PREP HUB ============================== */

function PrepHub({ questionProgress, setQuestionProgress, checklistProgress, toggleChecklistItem, userSkills, applications }) {
  const [tab, setTab] = useState("questions");
  return (
    <div className="view">
      <ViewHeader eyebrow="Prep hub" title="Interview readiness" subtitle="QA-specific practice, checklists, and gap checks." />
      <div className="tabs tabs-wide">
        {["questions", "checklists", "skill gaps"].map((t) => (
          <button key={t} className={"tab" + (tab === t ? " tab-active" : "")} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "questions" && <QuestionBank questionProgress={questionProgress} setQuestionProgress={setQuestionProgress} />}
      {tab === "checklists" && <ChecklistPanel checklistProgress={checklistProgress} toggleChecklistItem={toggleChecklistItem} />}
      {tab === "skill gaps" && <SkillGapOverview userSkills={userSkills} applications={applications} />}
    </div>
  );
}

function QuestionBank({ questionProgress, setQuestionProgress }) {
  const [cat, setCat] = useState("all");
  const [onlyUnpracticed, setOnlyUnpracticed] = useState(false);

  const filtered = QUESTION_BANK.filter((q) => {
    if (cat !== "all" && q.cat !== cat) return false;
    if (onlyUnpracticed && questionProgress[q.id]?.practiced) return false;
    return true;
  });
  const practicedCount = QUESTION_BANK.filter((q) => questionProgress[q.id]?.practiced).length;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Question bank</h3>
        <span className="panel-note mono">{practicedCount}/{QUESTION_BANK.length} practiced</span>
      </div>
      <div className="toolbar">
        <div className="filter-chips wrap">
          <button className={"chip" + (cat === "all" ? " chip-active" : "")} onClick={() => setCat("all")}>All</button>
          {QUESTION_CATEGORIES.map((c) => (
            <button key={c} className={"chip" + (cat === c ? " chip-active" : "")} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <label className="toggle-inline">
          <input type="checkbox" checked={onlyUnpracticed} onChange={(e) => setOnlyUnpracticed(e.target.checked)} />
          Unpracticed only
        </label>
      </div>
      <ul className="question-list">
        {filtered.map((q) => {
          const prog = questionProgress[q.id] || {};
          return (
            <li key={q.id} className="question-item">
              <button
                className="q-check"
                onClick={() => setQuestionProgress(q.id, { practiced: !prog.practiced })}
                title="Mark practiced"
              >
                {prog.practiced ? <CheckCircle2 size={18} color="var(--pass)" /> : <Circle size={18} color="var(--text-faint)" />}
              </button>
              <div className="q-body">
                <div className="q-cat">{q.cat}</div>
                <div className="q-text">{q.q}</div>
              </div>
              <div className="q-stars">
                {[1, 2, 3].map((n) => (
                  <button key={n} className="star-btn" onClick={() => setQuestionProgress(q.id, { confidence: prog.confidence === n ? 0 : n })}>
                    <Star size={14} fill={(prog.confidence || 0) >= n ? "var(--warn)" : "none"} color="var(--warn)" />
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ChecklistPanel({ checklistProgress, toggleChecklistItem }) {
  const [roundType, setRoundType] = useState(ROUND_TYPES[0]);
  const items = CHECKLISTS[roundType];
  const doneCount = items.filter((item) => checklistProgress[roundType + "::" + item]).length;

  return (
    <div className="panel">
      <div className="panel-head">
        <h3>Prep checklist</h3>
        <span className="panel-note mono">{doneCount}/{items.length} done</span>
      </div>
      <div className="filter-chips wrap">
        {ROUND_TYPES.map((t) => (
          <button key={t} className={"chip" + (roundType === t ? " chip-active" : "")} onClick={() => setRoundType(t)}>{t}</button>
        ))}
      </div>
      <ul className="checklist">
        {items.map((item) => {
          const key = roundType + "::" + item;
          const done = !!checklistProgress[key];
          return (
            <li key={key} className={"checklist-item" + (done ? " done" : "")} onClick={() => toggleChecklistItem(key)}>
              {done ? <CheckCircle2 size={17} color="var(--pass)" /> : <Circle size={17} color="var(--text-faint)" />}
              <span>{item}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SkillGapOverview({ userSkills, applications }) {
  const withJd = applications.filter((a) => a.jdText && a.jdText.trim());
  if (withJd.length === 0) {
    return (
      <div className="panel">
        <EmptyState icon={Link2} title="No job descriptions saved yet" body="Paste a JD into an application's Details tab, then check its Skill Match tab — or add skills to your profile first." />
      </div>
    );
  }
  return (
    <div className="panel">
      <div className="panel-head"><h3>Skill gaps across active applications</h3></div>
      <ul className="gap-overview-list">
        {withJd.map((a) => {
          const text = a.jdText.toLowerCase();
          const mentioned = ALL_SKILLS.filter((s) => text.includes(s.toLowerCase()));
          const gaps = mentioned.filter((s) => !userSkills.includes(s));
          return (
            <li key={a.id} className="gap-overview-item">
              <div className="gap-overview-head">
                <span className="job-id mono">{a.qaId}</span>
                <span>{a.role} · {a.company}</span>
              </div>
              {gaps.length === 0 ? (
                <span className="chip chip-pass">No gaps detected</span>
              ) : (
                <div className="chip-row">{gaps.map((s) => <span key={s} className="chip chip-fail">{s}</span>)}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ============================== CONTACTS ============================== */

function Contacts({ contacts, applications, addContact, updateContact, deleteContact }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", company: "", email: "", phone: "", appId: "", lastContact: "", notes: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="view">
      <ViewHeader
        eyebrow="Network"
        title="Contacts"
        subtitle="Recruiters and interviewers tied to your applications."
        action={<button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}><Plus size={16} /> Add contact</button>}
      />
      {showForm && (
        <div className="panel">
          <div className="form-grid">
            <Field label="Name"><input value={form.name} onChange={set("name")} placeholder="Jordan Lee" /></Field>
            <Field label="Role"><input value={form.role} onChange={set("role")} placeholder="Technical Recruiter" /></Field>
            <Field label="Company"><input value={form.company} onChange={set("company")} placeholder="Acme Corp" /></Field>
            <Field label="Email"><input value={form.email} onChange={set("email")} placeholder="jordan@acme.com" /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set("phone")} placeholder="Optional" /></Field>
            <Field label="Last contact"><input type="date" value={form.lastContact} onChange={set("lastContact")} /></Field>
            <Field label="Linked application">
              <select value={form.appId} onChange={set("appId")}>
                <option value="">None</option>
                {applications.map((a) => <option key={a.id} value={a.id}>{a.qaId} · {a.company}</option>)}
              </select>
            </Field>
          </div>
          <div className="modal-foot">
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button
              className="btn btn-primary"
              disabled={!form.name.trim()}
              onClick={() => { addContact(form); setForm({ name: "", role: "", company: "", email: "", phone: "", appId: "", lastContact: "", notes: "" }); setShowForm(false); }}
            >
              Save contact
            </button>
          </div>
        </div>
      )}

      {contacts.length === 0 ? (
        <EmptyState icon={Users} title="No contacts yet" body="Add recruiters or interviewers so follow-ups never slip." />
      ) : (
        <div className="contact-grid">
          {contacts.map((c) => {
            const linked = applications.find((a) => a.id === c.appId);
            return (
              <div key={c.id} className="contact-card">
                <div className="contact-top">
                  <div className="contact-avatar">{c.name.slice(0, 1).toUpperCase()}</div>
                  <div>
                    <div className="contact-name">{c.name}</div>
                    <div className="contact-role">{c.role}{c.company ? " · " + c.company : ""}</div>
                  </div>
                  <button className="icon-btn small" onClick={() => deleteContact(c.id)}><Trash2 size={13} /></button>
                </div>
                {c.email && <div className="contact-line"><Mail size={12} /> {c.email}</div>}
                {c.phone && <div className="contact-line"><Phone size={12} /> {c.phone}</div>}
                {c.lastContact && <div className="contact-line"><Clock size={12} /> Last contact {fmtDate(c.lastContact)}</div>}
                {linked && <div className="contact-linked mono">{linked.qaId}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================== REMINDERS ============================== */

function buildReminders(applications) {
  const items = [];
  applications.forEach((a) => {
    if (a.nextActionDate && a.stage !== "offer" && a.stage !== "rejected") {
      const days = daysFromToday(a.nextActionDate);
      items.push({
        key: a.id + "-next",
        appId: a.id,
        title: "Follow up — " + (a.role || "role") + " @ " + (a.company || "company"),
        date: a.nextActionDate,
        days,
        overdue: days < 0,
      });
    }
    a.interviews.forEach((iv) => {
      if (iv.date && iv.outcome === "Scheduled") {
        const days = daysFromToday(iv.date);
        items.push({
          key: iv.id,
          appId: a.id,
          title: iv.type + " — " + (a.company || "company"),
          date: iv.date,
          days,
          overdue: days < 0,
        });
      }
    });
  });
  return items.sort((x, y) => (x.date > y.date ? 1 : -1));
}

function Reminders({ applications, onOpen }) {
  const items = useMemo(() => buildReminders(applications), [applications]);
  const overdue = items.filter((i) => i.overdue);
  const upcoming = items.filter((i) => !i.overdue);

  return (
    <div className="view">
      <ViewHeader eyebrow="Stay on top of it" title="Reminders" subtitle="Every follow-up and interview date, in one place." />
      {items.length === 0 ? (
        <EmptyState icon={Bell} title="Nothing scheduled" body="Set a next-action date on an application, or log an interview round, to see it here." />
      ) : (
        <>
          {overdue.length > 0 && (
            <div className="panel">
              <div className="panel-head"><h3><AlertTriangle size={15} color="var(--fail)" /> Overdue</h3></div>
              <ul className="reminder-list">
                {overdue.map((r) => <ReminderRow key={r.key} r={r} onOpen={onOpen} />)}
              </ul>
            </div>
          )}
          <div className="panel">
            <div className="panel-head"><h3>Upcoming</h3></div>
            {upcoming.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="All clear" body="No upcoming items — nice." compact />
            ) : (
              <ul className="reminder-list">
                {upcoming.map((r) => <ReminderRow key={r.key} r={r} onOpen={onOpen} />)}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ReminderRow({ r, onOpen }) {
  return (
    <li className="reminder-row" onClick={() => onOpen(r.appId)}>
      <span className={"rm-badge" + (r.overdue ? " rm-overdue" : "")}>
        {r.overdue ? Math.abs(r.days) + "d overdue" : r.days === 0 ? "Today" : "In " + r.days + "d"}
      </span>
      <div className="rm-body">
        <div className="rm-title">{r.title}</div>
        <div className="rm-sub mono">{fmtDate(r.date)}</div>
      </div>
      <ChevronRight size={14} />
    </li>
  );
}

/* ============================== SKILL PROFILE ============================== */

function SkillProfile({ userSkills, toggleSkill }) {
  return (
    <div className="view">
      <ViewHeader
        eyebrow="Your baseline"
        title="Skill profile"
        subtitle="Select what you can genuinely speak to. This drives every skill-gap check."
      />
      <div className="panel">
        <div className="panel-head">
          <h3>Skills</h3>
          <span className="panel-note mono">{userSkills.length} selected</span>
        </div>
        {Object.entries(SKILL_GROUPS).map(([group, skills]) => (
          <div key={group} className="skill-group">
            <div className="skill-group-label">{group}</div>
            <div className="chip-row">
              {skills.map((s) => (
                <button
                  key={s}
                  className={"chip chip-toggle" + (userSkills.includes(s) ? " chip-active" : "")}
                  onClick={() => toggleSkill(s)}
                >
                  {userSkills.includes(s) && <CheckCircle2 size={12} />} {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== SHARED BITS ============================== */

function ViewHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="view-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, compact }) {
  return (
    <div className={"empty-state" + (compact ? " compact" : "")}>
      <Icon size={compact ? 20 : 26} color="var(--text-faint)" />
      <div className="empty-title">{title}</div>
      <div className="empty-body">{body}</div>
    </div>
  );
}

/* ============================== STYLES ============================== */

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

      :root{
        --bg:#0A0E13; --surface:#11161D; --surface-2:#171E27; --surface-hover:#1C2530;
        --border:#232C38; --border-strong:#334154;
        --text:#E7EEF5; --text-dim:#8B98A8; --text-faint:#57657A;
        --brand:#39D2C0; --brand-dim:rgba(57,210,192,0.14);
        --pass:#3FB950; --pass-dim:rgba(63,185,80,0.14);
        --fail:#F85149; --fail-dim:rgba(248,81,73,0.14);
        --run:#58A6FF; --run-dim:rgba(88,166,255,0.14);
        --warn:#D29922; --warn-dim:rgba(210,153,34,0.16);
        --radius:10px;
        --font-display:'Space Grotesk',Segoe UI,sans-serif;
        --font-body:'Inter',Segoe UI,sans-serif;
        --font-mono:'JetBrains Mono',Consolas,monospace;
      }
      *{box-sizing:border-box;}
      .shell{
        display:flex; min-height:100vh; background:var(--bg); color:var(--text);
        font-family:var(--font-body); font-size:14px;
      }
      .mono{font-family:var(--font-mono);}

      /* Sidebar */
      .sidebar{
        width:220px; flex-shrink:0; background:var(--surface); border-right:1px solid var(--border);
        display:flex; flex-direction:column; padding:20px 14px; gap:20px;
      }
      .brand{display:flex; align-items:center; gap:10px; padding:0 4px;}
      .brand-mark{
        width:34px;height:34px;border-radius:8px;background:linear-gradient(155deg,var(--brand),#1f8f82);
        color:#06110F; font-family:var(--font-display); font-weight:700; font-size:13px;
        display:flex;align-items:center;justify-content:center; letter-spacing:0.5px;
      }
      .brand-name{font-family:var(--font-display); font-weight:700; font-size:15px; letter-spacing:0.2px;}
      .brand-sub{font-size:11px; color:var(--text-faint);}
      .nav{display:flex; flex-direction:column; gap:2px;}
      .nav-item{
        display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:8px;
        background:transparent; border:none; color:var(--text-dim); font-size:13.5px; font-family:var(--font-body);
        cursor:pointer; text-align:left;
      }
      .nav-item:hover{background:var(--surface-hover); color:var(--text);}
      .nav-item.active{background:var(--brand-dim); color:var(--brand); font-weight:600;}
      .sidebar-add{margin-top:auto; width:100%; justify-content:center;}
      .sidebar-foot{
        display:flex; align-items:center; gap:6px; color:var(--text-faint); font-size:11px; padding:0 4px;
      }

      /* Main */
      .main{flex:1; min-width:0; padding:32px 40px; overflow-y:auto;}
      .view{max-width:1180px; margin:0 auto; display:flex; flex-direction:column; gap:22px;}
      .view-header{display:flex; align-items:flex-end; justify-content:space-between; gap:16px; flex-wrap:wrap;}
      .eyebrow{font-family:var(--font-mono); font-size:11px; letter-spacing:1.5px; text-transform:uppercase; color:var(--brand); margin-bottom:6px;}
      .view-header h1{font-family:var(--font-display); font-size:26px; font-weight:700; margin:0 0 4px;}
      .view-header p{color:var(--text-dim); margin:0; font-size:13.5px;}

      .btn{
        display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border-radius:8px;
        font-size:13px; font-weight:600; font-family:var(--font-body); border:1px solid transparent; cursor:pointer;
        white-space:nowrap;
      }
      .btn-primary{background:var(--brand); color:#052420;}
      .btn-primary:hover{filter:brightness(1.08);}
      .btn-primary:disabled{opacity:0.4; cursor:not-allowed;}
      .btn-ghost{background:transparent; color:var(--text-dim); border-color:var(--border);}
      .btn-ghost:hover{color:var(--text); border-color:var(--border-strong);}
      .btn-danger{background:var(--fail); color:#2b0705;}
      .btn-danger-ghost{background:transparent; color:var(--fail); border-color:var(--fail-dim); align-self:flex-start;}

      /* Run strip */
      .run-strip{display:flex; gap:2px; height:52px; border-radius:10px; overflow:hidden; border:1px solid var(--border); position:relative;}
      .run-seg{
        background:var(--surface-2); display:flex; flex-direction:column; justify-content:center; gap:1px;
        padding:6px 12px; min-width:70px; border-right:1px solid var(--border);
      }
      .run-seg:last-child{border-right:none;}
      .run-seg-dot{width:6px;height:6px;border-radius:50%; display:inline-block; margin-right:5px;}
      .run-seg-label{font-size:10.5px; color:var(--text-dim); text-transform:uppercase; letter-spacing:0.5px;}
      .run-seg-count{font-family:var(--font-mono); font-size:15px; font-weight:600;}
      .run-empty{padding:16px; color:var(--text-faint); font-size:13px;}

      /* Stat grid */
      .stat-grid{display:grid; grid-template-columns:repeat(4,1fr); gap:14px;}
      .stat-card{background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:16px;}
      .stat-icon{color:var(--text-faint); margin-bottom:10px;}
      .stat-card.tone-run .stat-icon{color:var(--run);}
      .stat-card.tone-warn .stat-icon{color:var(--warn);}
      .stat-card.tone-pass .stat-icon{color:var(--pass);}
      .stat-value{font-size:22px; font-weight:600;}
      .stat-label{font-size:12px; color:var(--text-dim); margin-top:2px;}

      .dash-grid{display:grid; grid-template-columns:1.3fr 1fr; gap:16px;}
      @media (max-width:900px){.dash-grid{grid-template-columns:1fr;} .stat-grid{grid-template-columns:repeat(2,1fr);}}

      .panel{background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:18px 20px;}
      .panel-head{display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;}
      .panel-head h3{font-family:var(--font-display); font-size:15px; margin:0; display:flex; align-items:center; gap:6px;}
      .panel-note{font-size:11.5px; color:var(--text-faint);}

      .funnel{display:flex; flex-direction:column; gap:12px;}
      .funnel-row{display:grid; grid-template-columns:90px 1fr 30px; align-items:center; gap:10px;}
      .funnel-label{font-size:12.5px; color:var(--text-dim);}
      .funnel-track{height:10px; background:var(--surface-2); border-radius:6px; overflow:hidden;}
      .funnel-fill{height:100%; border-radius:6px;}
      .funnel-count{text-align:right; font-size:13px;}

      .reminder-mini-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px;}
      .reminder-mini{display:flex; align-items:center; gap:10px; padding:8px; border-radius:8px; cursor:pointer;}
      .reminder-mini:hover{background:var(--surface-hover);}

      /* Toolbar / filters */
      .toolbar{display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;}
      .search-box{
        display:flex; align-items:center; gap:8px; background:var(--surface); border:1px solid var(--border);
        border-radius:8px; padding:8px 12px; color:var(--text-faint); min-width:220px;
      }
      .search-box input{background:none; border:none; outline:none; color:var(--text); font-size:13px; width:100%;}
      .filter-chips{display:flex; align-items:center; gap:6px;}
      .filter-chips.wrap{flex-wrap:wrap;}
      .filter-label{display:flex; align-items:center; gap:4px; font-size:11.5px; color:var(--text-faint); margin-right:4px;}
      .chip{
        padding:6px 11px; border-radius:100px; border:1px solid var(--border); background:var(--surface);
        color:var(--text-dim); font-size:12px; cursor:pointer; font-family:var(--font-body);
      }
      .chip-active{background:var(--brand-dim); border-color:var(--brand); color:var(--brand);}
      .chip-pass{background:var(--pass-dim); border-color:var(--pass); color:var(--pass);}
      .chip-fail{background:var(--fail-dim); border-color:var(--fail); color:var(--fail);}
      .chip-toggle{display:inline-flex; align-items:center; gap:4px;}
      .chip-row{display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;}

      /* Board */
      .board{display:grid; grid-template-columns:repeat(6,1fr); gap:12px; align-items:start;}
      @media (max-width:1100px){.board{grid-template-columns:repeat(3,1fr);}}
      .column{background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:10px; min-height:200px; transition:background 0.15s;}
      .column-over{background:var(--surface-hover); border-color:var(--border-strong);}
      .column-head{display:flex; align-items:center; gap:6px; padding:4px 6px 10px; border-bottom:1px solid var(--border); margin-bottom:8px;}
      .column-dot{width:7px;height:7px;border-radius:50%;}
      .column-title{font-size:12.5px; font-weight:600; flex:1;}
      .column-count{font-size:11px; color:var(--text-faint);}
      .column-body{display:flex; flex-direction:column; gap:8px; min-height:60px;}
      .column-empty{font-size:11px; color:var(--text-faint); text-align:center; padding:16px 0; border:1px dashed var(--border); border-radius:8px;}

      .job-card{
        background:var(--surface-2); border:1px solid var(--border); border-radius:9px; padding:10px 11px;
        cursor:grab; display:flex; flex-direction:column; gap:4px;
      }
      .job-card:hover{border-color:var(--border-strong);}
      .job-card-top{display:flex; align-items:center; justify-content:space-between;}
      .job-id{font-size:10.5px; color:var(--text-faint);}
      .priority-dot{width:7px;height:7px;border-radius:50%;}
      .job-role{font-size:13px; font-weight:600;}
      .job-company{display:flex; align-items:center; gap:5px; font-size:12px; color:var(--text-dim);}
      .job-meta{display:flex; align-items:center; gap:5px; font-size:11px; color:var(--text-faint);}

      /* Overlay / Drawer / Modal */
      .overlay{position:fixed; inset:0; background:rgba(4,7,10,0.6); display:flex; justify-content:flex-end; z-index:50;}
      .drawer{
        width:460px; max-width:92vw; height:100%; background:var(--surface); border-left:1px solid var(--border);
        padding:22px 22px 30px; overflow-y:auto; display:flex; flex-direction:column; gap:16px;
      }
      .drawer-head{display:flex; justify-content:space-between; align-items:flex-start; gap:10px;}
      .drawer-id{font-size:11px; color:var(--brand); margin-bottom:6px;}
      .drawer-title-input{
        background:none; border:none; font-family:var(--font-display); font-size:19px; font-weight:700;
        color:var(--text); width:100%; padding:2px 0; outline:none;
      }
      .drawer-sub-input{background:none; border:none; color:var(--text-dim); font-size:13px; width:100%; outline:none; padding:1px 0;}
      .drawer-stage-row{display:flex; align-items:center; gap:8px; flex-wrap:wrap;}

      .icon-btn{background:transparent; border:1px solid var(--border); border-radius:8px; padding:6px; color:var(--text-dim); cursor:pointer;}
      .icon-btn:hover{color:var(--text); border-color:var(--border-strong);}
      .icon-btn.small{padding:4px;}

      .tabs{display:flex; gap:4px; border-bottom:1px solid var(--border); flex-wrap:wrap;}
      .tabs-wide{margin-top:-6px;}
      .tab{
        background:none; border:none; padding:8px 12px; font-size:12.5px; color:var(--text-faint); cursor:pointer;
        border-bottom:2px solid transparent; display:flex; align-items:center; gap:6px; font-family:var(--font-body);
      }
      .tab-active{color:var(--brand); border-bottom-color:var(--brand); font-weight:600;}
      .tab-count{background:var(--surface-2); border-radius:100px; padding:0 6px; font-size:10.5px;}

      .drawer-body{display:flex; flex-direction:column; gap:14px;}
      .form-grid{display:grid; grid-template-columns:1fr 1fr; gap:12px;}
      .field{display:flex; flex-direction:column; gap:5px;}
      .field-full{grid-column:1/-1;}
      .field-label{font-size:11.5px; color:var(--text-faint);}
      input, select, textarea{
        background:var(--surface-2); border:1px solid var(--border); border-radius:7px; padding:8px 10px;
        color:var(--text); font-size:13px; font-family:var(--font-body); outline:none; width:100%;
      }
      input:focus, select:focus, textarea:focus{border-color:var(--brand);}
      textarea{resize:vertical;}
      .jd-link{grid-column:1/-1; display:inline-flex; align-items:center; gap:6px; color:var(--run); font-size:12.5px; text-decoration:none;}
      .confirm-row{grid-column:1/-1; display:flex; align-items:center; gap:10px; font-size:12.5px; color:var(--text-dim);}

      .modal{width:560px; max-width:92vw; max-height:88vh; overflow-y:auto; background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:22px; margin:auto; align-self:center; display:flex; flex-direction:column; gap:16px;}
      .modal-head{display:flex; justify-content:space-between; align-items:center;}
      .modal-head h3{font-family:var(--font-display); margin:0; font-size:17px;}
      .modal-foot{display:flex; justify-content:flex-end; gap:10px;}

      /* Notes */
      .note-input-row{display:flex; gap:8px; align-items:flex-start;}
      .note-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px;}
      .note-item{display:flex; gap:10px; font-size:12.5px; padding:10px; background:var(--surface-2); border-radius:8px;}
      .note-date{color:var(--text-faint); flex-shrink:0;}

      /* Interviews */
      .add-interview-row{display:flex; gap:8px; flex-wrap:wrap;}
      .add-interview-row select, .add-interview-row input{flex:1; min-width:120px;}
      .round-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:10px;}
      .round-item{background:var(--surface-2); border:1px solid var(--border); border-radius:9px; padding:10px;}
      .round-top{display:flex; justify-content:space-between; align-items:center;}
      .round-type{font-weight:600; font-size:12.5px;}
      .round-meta-row{display:flex; align-items:center; gap:8px; font-size:11.5px; color:var(--text-dim); margin:6px 0;}
      .outcome-select{width:auto; padding:4px 8px; font-size:11.5px; margin-left:auto;}
      .round-notes{margin-top:4px;}

      /* Skill match */
      .skill-match{display:flex; flex-direction:column;}
      .match-score{margin-bottom:14px;}
      .match-score-num{font-size:26px; font-weight:700; color:var(--brand);}
      .match-score-label{font-size:12px; color:var(--text-dim);}
      .skill-section-label{font-size:11.5px; color:var(--text-faint); margin-bottom:6px; text-transform:uppercase; letter-spacing:0.4px;}

      /* Question bank */
      .question-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; margin-top:14px;}
      .question-item{display:flex; align-items:flex-start; gap:10px; padding:10px; background:var(--surface-2); border-radius:9px;}
      .q-check{background:none; border:none; cursor:pointer; padding:1px;}
      .q-body{flex:1;}
      .q-cat{font-size:10.5px; color:var(--brand); margin-bottom:3px; text-transform:uppercase; letter-spacing:0.4px;}
      .q-text{font-size:13px;}
      .q-stars{display:flex; gap:2px;}
      .star-btn{background:none; border:none; cursor:pointer; padding:1px;}
      .toggle-inline{display:flex; align-items:center; gap:6px; font-size:12px; color:var(--text-dim);}

      /* Checklist */
      .checklist{list-style:none; margin:14px 0 0; padding:0; display:flex; flex-direction:column; gap:8px;}
      .checklist-item{display:flex; align-items:center; gap:10px; padding:10px; background:var(--surface-2); border-radius:9px; cursor:pointer; font-size:13px;}
      .checklist-item.done{color:var(--text-faint); text-decoration:line-through;}

      .gap-overview-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:14px;}
      .gap-overview-head{display:flex; gap:8px; font-size:13px; margin-bottom:6px;}

      /* Contacts */
      .contact-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:12px;}
      .contact-card{background:var(--surface); border:1px solid var(--border); border-radius:11px; padding:14px; display:flex; flex-direction:column; gap:6px;}
      .contact-top{display:flex; align-items:center; gap:10px;}
      .contact-avatar{width:32px;height:32px;border-radius:50%; background:var(--brand-dim); color:var(--brand); display:flex; align-items:center; justify-content:center; font-weight:700; font-size:13px; flex-shrink:0;}
      .contact-name{font-weight:600; font-size:13.5px;}
      .contact-role{font-size:11.5px; color:var(--text-faint);}
      .contact-line{display:flex; align-items:center; gap:6px; font-size:12px; color:var(--text-dim);}
      .contact-linked{font-size:11px; color:var(--brand); margin-top:2px;}

      /* Reminders */
      .reminder-list{list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px;}
      .reminder-row{display:flex; align-items:center; gap:12px; padding:10px; border-radius:9px; cursor:pointer;}
      .reminder-row:hover, .reminder-mini:hover{background:var(--surface-hover);}
      .rm-badge{font-size:10.5px; font-family:var(--font-mono); padding:3px 8px; border-radius:100px; background:var(--run-dim); color:var(--run); white-space:nowrap;}
      .rm-overdue{background:var(--fail-dim); color:var(--fail);}
      .rm-body{flex:1;}
      .rm-title{font-size:13px;}
      .rm-sub{font-size:11px; color:var(--text-faint);}

      /* Skill profile */
      .skill-group{margin-bottom:16px;}
      .skill-group-label{font-size:12px; font-weight:600; color:var(--text-dim); margin-bottom:8px;}

      /* Empty state */
      .empty-state{display:flex; flex-direction:column; align-items:center; text-align:center; gap:6px; padding:40px 20px; color:var(--text-dim);}
      .empty-state.compact{padding:24px 10px;}
      .empty-title{font-weight:600; color:var(--text); font-size:13.5px; margin-top:4px;}
      .empty-body{font-size:12px; color:var(--text-faint); max-width:280px;}

      ::-webkit-scrollbar{width:8px; height:8px;}
      ::-webkit-scrollbar-thumb{background:var(--border-strong); border-radius:4px;}
      ::-webkit-scrollbar-track{background:transparent;}
    `}</style>
  );
}

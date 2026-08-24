// Static data ported from qa-job-tracker.jsx (TestPath)

export const STAGES = [
  { key: "backlog", label: "Backlog", hint: "queued", dot: "var(--text-faint)" },
  { key: "applied", label: "Applied", hint: "queued", dot: "var(--run)" },
  { key: "screening", label: "Screening", hint: "running", dot: "var(--run)" },
  { key: "interview", label: "Interview", hint: "running", dot: "var(--warn)" },
  { key: "offer", label: "Offer", hint: "passed", dot: "var(--pass)" },
  { key: "rejected", label: "Closed", hint: "failed", dot: "var(--fail)" },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];

export const PRIORITIES = [
  { key: "high", label: "High", color: "var(--fail)" },
  { key: "med", label: "Medium", color: "var(--warn)" },
  { key: "low", label: "Low", color: "var(--text-faint)" },
] as const;

export type PriorityKey = (typeof PRIORITIES)[number]["key"];

export const ROUND_TYPES = [
  "Screening Call",
  "Manual / Functional Round",
  "Automation / Coding Round",
  "System & Test Strategy Design",
  "Behavioral Round",
  "Final / Panel Round",
];

export const ROUND_OUTCOMES = ["Scheduled", "Passed", "Did not pass", "Awaiting result"];

export const QUESTION_BANK = [
  { id: "q1", cat: "Manual Testing & STLC", q: "Walk through the STLC and where you'd insert risk-based prioritization." },
  { id: "q2", cat: "Manual Testing & STLC", q: "How do you decide between equivalence partitioning and boundary value analysis for a given input field?" },
  { id: "q3", cat: "Manual Testing & STLC", q: "Describe a defect you found that developers initially disputed. How did you make the case?" },
  { id: "q4", cat: "Manual Testing & STLC", q: "How do you scope exploratory testing sessions so they stay productive rather than random?" },
  { id: "q5", cat: "Manual Testing & STLC", q: "What's your process for writing a test case that a new teammate could execute without asking you questions?" },
  { id: "q6", cat: "Manual Testing & STLC", q: "How do you decide what NOT to test when a release timeline is compressed?" },
  { id: "q7", cat: "Automation Engineering", q: "How do you decide what belongs in the automation suite versus what stays manual?" },
  { id: "q8", cat: "Automation Engineering", q: "Explain the Page Object Model and a case where it broke down for you." },
  { id: "q9", cat: "Automation Engineering", q: "How do you handle flaky UI tests without just adding sleeps?" },
  { id: "q10", cat: "Automation Engineering", q: "Compare Selenium, Playwright, and Cypress for a project with heavy cross-browser needs." },
  { id: "q11", cat: "Automation Engineering", q: "How would you design a data-driven test framework from scratch?" },
  { id: "q12", cat: "Automation Engineering", q: "Describe how you've integrated automated tests into a CI/CD pipeline, including failure handling." },
  { id: "q13", cat: "API Testing", q: "How do you approach testing an API you didn't write and have no documentation for?" },
  { id: "q14", cat: "API Testing", q: "What's the difference between contract testing and integration testing, and when would you use each?" },
  { id: "q15", cat: "API Testing", q: "How do you validate response schemas at scale across many endpoints?" },
  { id: "q16", cat: "API Testing", q: "Walk through testing an endpoint's error handling, not just its happy path." },
  { id: "q17", cat: "API Testing", q: "How do you manage authentication tokens and test data across an API test suite?" },
  { id: "q18", cat: "API Testing", q: "When would you reach for Postman versus a code-based framework like REST Assured?" },
  { id: "q19", cat: "SQL & Databases", q: "Write a query to find duplicate records in a table with a supposedly unique key." },
  { id: "q20", cat: "SQL & Databases", q: "How do you verify data integrity after an ETL or migration job runs?" },
  { id: "q21", cat: "SQL & Databases", q: "Explain how you'd test a system that writes to both a relational DB and a NoSQL store." },
  { id: "q22", cat: "SQL & Databases", q: "What's your approach to generating and cleaning up test data safely in a shared environment?" },
  { id: "q23", cat: "SQL & Databases", q: "How do joins help you validate data consistency across related tables?" },
  { id: "q24", cat: "Test Strategy & Framework Design", q: "How would you design a test strategy for a system with no existing test coverage?" },
  { id: "q25", cat: "Test Strategy & Framework Design", q: "What does a healthy test pyramid look like for a microservices architecture, and how do you get a team there?" },
  { id: "q26", cat: "Test Strategy & Framework Design", q: "How do you decide what quality gates block a release versus what's advisory?" },
  { id: "q27", cat: "Test Strategy & Framework Design", q: "Describe how you'd introduce test ownership to a team that treats QA as a separate, siloed step." },
  { id: "q28", cat: "Test Strategy & Framework Design", q: "How do you measure whether your automation suite is actually reducing risk, not just running?" },
  { id: "q29", cat: "Agile & Process", q: "How do you fit test design into a two-week sprint without becoming the bottleneck?" },
  { id: "q30", cat: "Agile & Process", q: "What does 'definition of done' mean for a story from a QA perspective?" },
  { id: "q31", cat: "Agile & Process", q: "How do you push back when a story is accepted without adequate test coverage?" },
  { id: "q32", cat: "Agile & Process", q: "Describe how you collaborate with product and design before code is even written." },
  { id: "q33", cat: "Behavioral", q: "Tell me about a time you disagreed with an engineer about whether something was a bug." },
  { id: "q34", cat: "Behavioral", q: "Describe a release that went wrong despite your testing. What did you change afterward?" },
  { id: "q35", cat: "Behavioral", q: "How do you handle being the person who has to say 'this isn't ready' close to a deadline?" },
  { id: "q36", cat: "Behavioral", q: "Tell me about a time you mentored someone on testing practices." },
];

export const QUESTION_CATEGORIES = [...new Set(QUESTION_BANK.map((q) => q.cat))];

export const SKILL_GROUPS: Record<string, string[]> = {
  "Automation Tools": ["Selenium", "Playwright", "Cypress", "Appium", "WebdriverIO", "TestNG", "JUnit", "PyTest"],
  "Languages": ["Java", "Python", "JavaScript", "TypeScript", "C#"],
  "API & Performance": ["Postman", "REST Assured", "SoapUI", "JMeter", "k6", "Gatling"],
  "Databases": ["SQL", "MySQL", "PostgreSQL", "MongoDB"],
  "CI/CD & Tooling": ["Jenkins", "GitHub Actions", "GitLab CI", "Docker", "Git", "JIRA", "TestRail", "Zephyr"],
  "Practices": ["Agile", "Scrum", "BDD", "Cucumber", "Gherkin", "Page Object Model", "Exploratory Testing",
    "Accessibility Testing", "Security Testing", "Cross-browser Testing", "Mobile Testing", "Contract Testing",
    "Performance Testing", "Regression Testing"],
};

export const ALL_SKILLS = Object.values(SKILL_GROUPS).flat();

export const CHECKLISTS: Record<string, string[]> = {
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

// Application data model (matches the reference's localStorage shape)
export type Application = {
  id: string;
  qaId: string;
  company: string;
  role: string;
  location: string;
  salary: string;
  jdUrl: string;
  jdText: string;
  priority: PriorityKey;
  stage: StageKey;
  appliedDate: string;
  nextActionDate: string;
  resumeVersion: string;
  notes: Note[];
  interviews: Interview[];
  createdAt: string;
};

export type Note = { id: string; text: string; date: string };
export type Interview = {
  id: string;
  type: string;
  date: string;
  interviewer: string;
  outcome: string;
  notes: string;
};

export type TrackerState = {
  applications: Application[];
  contacts: Contact[];
  userSkills: string[];
  questionProgress: Record<string, { practiced?: boolean; confidence?: number }>;
  checklistProgress: Record<string, boolean>;
  seq: number;
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  appId: string;
  lastContact: string;
  notes: string;
};

// ---------- sample seed data (local-date helpers, then realistic QA job-search state) ----------

function localDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localDate(d);
}

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return localDate(d);
}

export const DEFAULT_DATA: TrackerState = {
  applications: [
    {
      id: "a1",
      qaId: "TP-001",
      company: "Razorpay",
      role: "Senior QA Automation Engineer",
      location: "Bengaluru / Karnataka",
      salary: "₹20-30 LPA",
      jdUrl: "https://www.example.com/careers/senior-qa-automation",
      jdText:
        "Senior QA Automation Engineer to own testing for our payments platform. 6+ years with Selenium, Java, TestNG and Maven. Strong API testing with REST Assured and Postman. Experience with Jenkins CI/CD, Docker containers, and SQL for data validation. Agile and Scrum daily rituals, JIRA for defect tracking. Good to have: JMeter performance testing.",
      priority: "high",
      stage: "interview",
      appliedDate: daysAgo(12),
      nextActionDate: daysFromNow(5),
      resumeVersion: "QA_Auto_v4.pdf",
      notes: [
        { id: "n1", text: "Recruiter call went well — team uses Selenium + Java, hybrid 3 days/week.", date: daysAgo(9) },
        { id: "n2", text: "Round 2 feedback: strong BVA/ECP answers, asked to prep framework architecture for round 3.", date: daysAgo(4) },
      ],
      interviews: [
        { id: "iv1", type: "Screening Call", date: daysAgo(9), interviewer: "Priya Sharma", outcome: "Passed", notes: "Discussed automation stack, team size, and hybrid work model." },
        { id: "iv2", type: "Manual / Functional Round", date: daysAgo(5), interviewer: "Arjun Nair", outcome: "Passed", notes: "Live test case writing on the payments flow. BVA + equivalence partitioning questions went well." },
        { id: "iv3", type: "Automation / Coding Round", date: daysFromNow(2), interviewer: "", outcome: "Scheduled", notes: "Live coding: Selenium framework design + REST Assured API tests." },
      ],
      createdAt: daysAgo(12),
    },
    {
      id: "a2",
      qaId: "TP-002",
      company: "Swiggy",
      role: "SDET Engineer",
      location: "Remote / India",
      salary: "₹18-25 LPA",
      jdUrl: "https://www.example.com/careers/sdet",
      jdText:
        "SDET Engineer for our consumer apps team. Build end-to-end automation with Playwright and TypeScript, run tests on GitHub Actions with Docker, and validate API contracts. Strong SQL, Git, and a bias for fixing flaky tests. Cypress experience is a plus. Contract testing and k6 load testing are nice-to-haves.",
      priority: "high",
      stage: "screening",
      appliedDate: daysAgo(6),
      nextActionDate: daysFromNow(1),
      resumeVersion: "SDET_v2.pdf",
      notes: [
        { id: "n3", text: "Applied via referral from Karthik. Recruiter confirmed resume shortlisted.", date: daysAgo(4) },
      ],
      interviews: [
        { id: "iv4", type: "Screening Call", date: daysFromNow(3), interviewer: "Sneha Kulkarni", outcome: "Scheduled", notes: "" },
      ],
      createdAt: daysAgo(6),
    },
    {
      id: "a3",
      qaId: "TP-003",
      company: "Freshworks",
      role: "QA Automation Engineer",
      location: "Chennai / Tamil Nadu",
      salary: "₹12-18 LPA",
      jdUrl: "https://www.example.com/careers/qa-automation",
      jdText:
        "QA Automation Engineer with 3-5 years of experience. Core stack: Selenium, Python, pytest. Automate web and mobile (Appium) flows, integrate with Jenkins, and run performance checks with JMeter. Manual regression and exploratory testing on new features. Familiarity with JIRA and Agile workflows.",
      priority: "med",
      stage: "applied",
      appliedDate: daysAgo(3),
      nextActionDate: daysAgo(1),
      resumeVersion: "QA_Auto_v4.pdf",
      notes: [
        { id: "n4", text: "Application submitted on careers portal. Sent a follow-up to HR — no response yet.", date: daysAgo(1) },
      ],
      interviews: [],
      createdAt: daysAgo(3),
    },
    {
      id: "a4",
      qaId: "TP-004",
      company: "Zoho",
      role: "QA Engineer (Manual + Automation)",
      location: "Chennai / Tamil Nadu",
      salary: "₹15-20 LPA + ESOPs",
      jdUrl: "https://www.example.com/careers/qa-engineer",
      jdText:
        "QA Engineer for our product suites. Hands-on functional, regression, and UAT testing. API testing with Postman, SQL for backend validation. Experience with test planning, defect management in JIRA, and TestRail. BDD with Cucumber is a bonus. Agile and Scrum experience required.",
      priority: "high",
      stage: "offer",
      appliedDate: daysAgo(20),
      nextActionDate: "",
      resumeVersion: "QA_Manual_v3.pdf",
      notes: [
        { id: "n5", text: "Offer received — ₹18 LPA + ESOPs. Reference check completed.", date: daysAgo(2) },
      ],
      interviews: [
        { id: "iv5", type: "Screening Call", date: daysAgo(18), interviewer: "Meera Iyer", outcome: "Passed", notes: "Quick intro; discussed product suite and team structure." },
        { id: "iv6", type: "Manual / Functional Round", date: daysAgo(14), interviewer: "Karthik S.", outcome: "Passed", notes: "Test case design on CRM module, defect reporting walkthrough." },
        { id: "iv7", type: "System & Test Strategy Design", date: daysAgo(10), interviewer: "Meera Iyer", outcome: "Passed", notes: "Presented test pyramid and quality gate proposal." },
        { id: "iv8", type: "Final / Panel Round", date: daysAgo(6), interviewer: "CTO + QA Lead", outcome: "Passed", notes: "Behavioral + culture fit. Offer extended the next day." },
      ],
      createdAt: daysAgo(20),
    },
    {
      id: "a5",
      qaId: "TP-005",
      company: "Accenture",
      role: "Automation Test Engineer",
      location: "Hyderabad / Telangana",
      salary: "₹10-15 LPA",
      jdUrl: "https://www.example.com/careers/automation-test-engineer",
      jdText:
        "Automation Test Engineer to support enterprise clients. Selenium WebDriver, Java, TestNG, CI/CD with Jenkins. API testing with REST Assured and SOAP. Experience with Git, Agile, and offshore delivery models. Cross-browser testing on Selenium Grid.",
      priority: "low",
      stage: "rejected",
      appliedDate: daysAgo(15),
      nextActionDate: "",
      resumeVersion: "QA_Auto_v2.pdf",
      notes: [
        { id: "n6", text: "Rejected after screening — role was put on hold by the client.", date: daysAgo(2) },
      ],
      interviews: [],
      createdAt: daysAgo(15),
    },
    {
      id: "a6",
      qaId: "TP-006",
      company: "Flipkart",
      role: "SDET — Playwright",
      location: "Bengaluru / Karnataka",
      salary: "₹20-28 LPA",
      jdUrl: "https://www.example.com/careers/sdet-playwright",
      jdText:
        "SDET with strong Playwright and TypeScript skills to build reliable end-to-end suites for e-commerce checkout flows. Experience with GitHub Actions, Docker, and contract testing. Familiarity with k6 for load testing and MongoDB for data seeding.",
      priority: "med",
      stage: "backlog",
      appliedDate: "",
      nextActionDate: daysFromNow(2),
      resumeVersion: "",
      notes: [],
      interviews: [],
      createdAt: daysAgo(1),
    },
    {
      id: "a7",
      qaId: "TP-007",
      company: "Amazon",
      role: "QA Engineer",
      location: "Hyderabad / Telangana",
      salary: "₹15-22 LPA",
      jdUrl: "https://www.example.com/careers/qa-engineer-marketplace",
      jdText:
        "QA Engineer to work on marketplace payments. Test strategy design, UAT coordination, and automation with Selenium and Java. Strong SQL for data validation, API testing with Postman. Experience driving quality gates in Agile sprints.",
      priority: "med",
      stage: "applied",
      appliedDate: daysAgo(1),
      nextActionDate: daysFromNow(4),
      resumeVersion: "QA_Auto_v4.pdf",
      notes: [],
      interviews: [],
      createdAt: daysAgo(1),
    },
    {
      id: "a8",
      qaId: "TP-008",
      company: "Deloitte",
      role: "Quality Assurance Lead",
      location: "Gurugram / Haryana",
      salary: "₹25-35 LPA",
      jdUrl: "https://www.example.com/careers/qa-lead",
      jdText:
        "QA Lead to define test strategy, test planning, and quality gates for large-scale engagements. Hands-on with JMeter performance testing, Selenium, and JIRA. Manage a small team, coordinate UAT with clients, and report to program leadership. Agile and Scrum.",
      priority: "low",
      stage: "backlog",
      appliedDate: "",
      nextActionDate: "",
      resumeVersion: "",
      notes: [],
      interviews: [],
      createdAt: daysAgo(0),
    },
  ],
  contacts: [
    {
      id: "c1",
      name: "Priya Sharma",
      role: "Technical Recruiter",
      company: "Razorpay",
      email: "priya.sharma@example.com",
      phone: "+91 98450 11223",
      appId: "a1",
      lastContact: daysAgo(2),
      notes: "Friendly recruiter; mentioned two open QA roles on the team.",
    },
    {
      id: "c2",
      name: "Arjun Nair",
      role: "SDET Lead",
      company: "Swiggy",
      email: "arjun.nair@example.com",
      phone: "",
      appId: "a2",
      lastContact: daysAgo(0),
      notes: "Interviewer for the screening call; referred the resume internally.",
    },
    {
      id: "c3",
      name: "Meera Iyer",
      role: "Hiring Manager",
      company: "Zoho",
      email: "meera.iyer@example.com",
      phone: "+91 90080 55667",
      appId: "a4",
      lastContact: daysAgo(5),
      notes: "Extended the offer; decision expected by end of month.",
    },
    {
      id: "c4",
      name: "Karthik Subramanian",
      role: "Senior QA Engineer",
      company: "Flipkart",
      email: "karthik.s@example.com",
      phone: "",
      appId: "a6",
      lastContact: daysAgo(9),
      notes: "Can refer internally once resume is polished.",
    },
    {
      id: "c5",
      name: "Ananya Rao",
      role: "Recruitment Lead",
      company: "Accenture",
      email: "ananya.rao@example.com",
      phone: "+91 98123 44556",
      appId: "a5",
      lastContact: daysAgo(3),
      notes: "Rejected — role put on hold; stay in touch for future openings.",
    },
  ],
  userSkills: [
    "Java", "Python", "JavaScript", "TypeScript", "Selenium", "Playwright", "Cypress",
    "Postman", "REST Assured", "SQL", "MySQL", "PostgreSQL", "Jenkins", "GitHub Actions",
    "Docker", "JMeter", "k6", "Git", "JIRA", "TestRail", "Agile", "Scrum", "BDD",
    "Cucumber", "TestNG", "Appium", "Page Object Model",
  ],
  questionProgress: {
    q1: { practiced: true, confidence: 3 },
    q2: { practiced: true, confidence: 2 },
    q7: { practiced: true, confidence: 3 },
    q8: { practiced: true, confidence: 2 },
    q10: { practiced: true, confidence: 1 },
    q14: { practiced: true, confidence: 2 },
    q19: { practiced: true, confidence: 3 },
    q24: { practiced: false, confidence: 2 },
    q33: { practiced: true, confidence: 2 },
  },
  checklistProgress: {
    "Screening Call::Read the JD line by line and note 3 keywords to weave into answers": true,
    "Screening Call::Prepare a 60-second walkthrough of your current role": true,
    "Screening Call::Have 2 questions ready about the team's test ownership model": true,
    "Manual / Functional Round::Review STLC and defect life cycle terminology": true,
    "Automation / Coding Round::Review Selenium/Playwright/Cypress syntax for your strongest tool": true,
    "Behavioral Round::Prepare 3 STAR stories: a disagreement, a failure, a mentoring moment": true,
  },
  seq: 8,
};

export const STORAGE_KEY = "qa-tracker-state-v2";

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function fmtDate(d: string) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  if (isNaN(dt.getTime())) return d;
  // Fixed format with an explicit locale so SSR and client renders match exactly.
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function daysFromToday(d: string) {
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dt = new Date(d + "T00:00:00");
  return Math.round((dt.getTime() - today.getTime()) / 86400000);
}

export function stageMeta(key: string) {
  return STAGES.find((s) => s.key === key) ?? STAGES[0];
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

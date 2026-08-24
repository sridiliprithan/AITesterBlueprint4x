import type { JobPosting, JobSource } from "@/lib/jobs/types";

// Search URLs the user can click through to (always accurate, no scraping needed)
export const SOURCE_SEARCH_URLS: Record<JobSource, (query: string, location: string) => string> = {
  linkedin: (q, l) =>
    `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(l)}&f_TPR=r604800`,
  naukri: (q, l) =>
    `https://www.naukri.com/${encodeURIComponent(q.split(" ").join("-").toLowerCase())}-jobs-in-${encodeURIComponent(l.split(" ").join("-").toLowerCase())}`,
  mock: () => "#",
};

// Company pools for realistic mock data (freshly generated with today's date, within last 7 days)
const MOCK_COMPANIES = {
  linkedin: [
    "Accenture", "Infosys", "TCS", "Cognizant", "Wipro", "Capgemini", "IBM", "Deloitte",
    "Amazon", "Microsoft", "Flipkart", "Zoho", "Freshworks", "Razorpay", "Swiggy", "Uber",
  ],
  naukri: [
    "HCL Technologies", "LTIMindtree", "Mphasis", "Tech Mahindra", "Persistent", "Mindtree",
    "Hexaware", "DXC Technology", "Wells Fargo", "JPMorgan", "Paytm", "PhonePe", "Myntra",
  ],
};

const TITLES = [
  "QA Automation Engineer",
  "SDET Engineer",
  "Senior QA Engineer",
  "Test Engineer — Automation",
  "Quality Assurance Lead",
  "QA Engineer (Manual + Automation)",
  "Automation Test Engineer — Selenium",
  "SDET — Playwright",
];

const CITIES = ["Bangalore", "Hyderabad", "Pune", "Chennai", "Gurugram", "Noida", "Mumbai", "Remote"];

const SKILL_SNIPPETS = [
  "Selenium, Java, TestNG, Maven, CI/CD with Jenkins. API testing with REST Assured.",
  "Playwright with TypeScript, GitHub Actions, Docker. Strong SQL and API testing.",
  "Manual + automation: functional, regression, API (Postman), SQL. JIRA workflow.",
  "Selenium WebDriver, Python, pytest, Appium for mobile, JMeter for performance.",
  "Cypress, JavaScript, contract testing, k6 load testing, AWS-based test infra.",
  "Test strategy, test planning, UAT coordination, defect management, Agile/Scrum.",
  "REST Assured, Postman, SOAP, microservices testing, Kafka event validation.",
  "End-to-end automation, Page Object Model, BDD with Cucumber, cross-browser testing.",
];

const LOCATIONS_MAP: Record<string, string> = {
  "Bangalore": "Bengaluru / Karnataka",
  "Hyderabad": "Hyderabad / Telangana",
  "Pune": "Pune / Maharashtra",
  "Chennai": "Chennai / Tamil Nadu",
  "Gurugram": "Gurugram / Haryana",
  "Noida": "Noida / Uttar Pradesh",
  "Mumbai": "Mumbai / Maharashtra",
  "Remote": "Remote / India",
};

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function generateMockJobs(source: "linkedin" | "naukri", query: string, location: string, days: number): JobPosting[] {
  const companies = MOCK_COMPANIES[source];
  const base = query.toLowerCase().replace(/\s+/g, " ");
  const jobs: JobPosting[] = [];

  for (let i = 0; i < 14; i++) {
    const company = companies[i % companies.length];
    const title = TITLES[i % TITLES.length];
    const city = location && location !== "All India" ? location : CITIES[i % CITIES.length];
    const postedDays = i % Math.max(days, 1);
    const id = `${source}-${company}-${i}-${postedDays}`;

    jobs.push({
      id,
      title,
      company,
      location: LOCATIONS_MAP[city] ?? city,
      source,
      url: SOURCE_SEARCH_URLS[source](base || "QA automation testing jobs", city),
      postedAt: daysAgoISO(postedDays),
      snippet: SKILL_SNIPPETS[i % SKILL_SNIPPETS.length],
      salary: ["₹6-12 LPA", "₹8-15 LPA", "₹12-20 LPA", "₹15-25 LPA", "₹20-32 LPA"][i % 5],
    });
  }

  return jobs;
}

/**
 * Try to fetch real job listings from a source's public HTML search page.
 * Anti-bot protections frequently block server-side fetches, so any failure
 * falls back to freshly-generated mock data (clearly flagged in the UI).
 */
export async function fetchSourceJobs(
  source: "linkedin" | "naukri",
  query: string,
  location: string,
  days: number
): Promise<{ jobs: JobPosting[]; live: boolean }> {
  const url = SOURCE_SEARCH_URLS[source](query, location);
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const jobs = parseJobsFromHtml(html, source, query, days);
    if (jobs.length === 0) throw new Error("No jobs parsed");
    return { jobs, live: true };
  } catch {
    // fall back to mock, flagged so the UI can tell the user
    return { jobs: generateMockJobs(source, query, location, days), live: false };
  }
}

function parseJobsFromHtml(html: string, source: "linkedin" | "naukri", _query: string, days: number): JobPosting[] {
  // Minimal, defensive parser: look for job-card-ish anchors. Real-world parsing of
  // these sites is unreliable and changes often — this attempts best-effort only.
  const jobs: JobPosting[] = [];
  try {
    if (source === "linkedin") {
      const re = /<a[^>]+href="(\/jobs\/view\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(html)) !== null && guard++ < 30) {
        const titleMatch = m[2].match(/<h3[^>]*>([^<]+)</);
        if (!titleMatch) continue;
        const title = titleMatch[1].replace(/&amp;/g, "&").trim();
        if (!title) continue;
        jobs.push({
          id: "linkedin-live-" + jobs.length,
          title,
          company: "LinkedIn listing",
          location: "See posting",
          source: "linkedin",
          url: "https://www.linkedin.com" + m[1],
          postedAt: daysAgoISO(jobs.length % Math.max(days, 1)),
          snippet: "Live listing from LinkedIn — click through for details.",
        });
      }
    } else {
      // naukri: search for job title anchors
      const re = /<a[^>]+href="(\/(?:[^"]*job[^"]*))"[^>]*>([\s\S]*?)<\/a>/gi;
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(html)) !== null && guard++ < 30) {
        const text = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (text.length < 10) continue;
        jobs.push({
          id: "naukri-live-" + jobs.length,
          title: text.slice(0, 90),
          company: "Naukri listing",
          location: "See posting",
          source: "naukri",
          url: "https://www.naukri.com" + m[1],
          postedAt: daysAgoISO(jobs.length % Math.max(days, 1)),
          snippet: "Live listing from Naukri — click through for details.",
        });
      }
    }
  } catch {
    // ignore parse errors — fallback happens at the caller
  }
  return jobs;
}

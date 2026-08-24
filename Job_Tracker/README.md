# Job Tracker — QA Pipeline

A full-featured QA job-search command center, built from the `qa-job-tracker.jsx`
reference app (TestPath) and upgraded with live job feeds, resume scoring, and
motivational quotes.

## Features

- **Dashboard** — pipeline run-strip, response/interview/offer rates, funnel, upcoming reminders, and a daily motivational quote
- **Pipeline** — drag-and-drop kanban (Backlog → Applied → Screening → Interview → Offer → Closed) with search + priority filters
- **Live Jobs** — QA jobs from **LinkedIn** and **Naukri**, filtered to the **last 7 days** by default, with keyword/city/source/date filters and one-click "Log application"
- **Resume Score** — paste or upload your resume → QA keyword coverage score with per-category breakdown and actionable suggestions
- **Prep Hub** — 36-question QA interview bank (confidence + practiced tracking), per-round checklists, and JD skill-gap analysis
- **Contacts** — recruiters/interviewers linked to applications
- **Reminders** — follow-ups and interview dates, overdue + upcoming
- **Skill Profile** — drives every skill-gap check
- **Motivational quotes** — context-aware engine on the dashboard and at key moments (rejection, offer, interview)

## Run

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000

Data persists in your browser's localStorage (same key as the original app:
`qa-tracker-state`).

## Live jobs — how it works

`/api/jobs` tries to fetch real listings from LinkedIn and Naukri search pages
server-side. Both sites block automated scraping (login walls / bot protection),
so the API falls back to freshly-generated sample listings **clearly labeled**
"Sample data" in the UI. Every card links to the real site's filtered search
(LinkedIn `f_TPR=r604800` = past 7 days), so one click gives you the true live
jobs. Swap in a scraping proxy or an official API key (e.g. JSearch, Adzuna) in
`src/lib/jobs/providers.ts` to get true live listings.

## Structure

```
src/
├── app/
│   ├── page.tsx            # client tracker app
│   └── api/jobs/route.ts   # LinkedIn + Naukri job fetch (mock fallback)
├── components/             # dashboard, pipeline, drawer, jobs feed, resume score, prep hub, …
├── hooks/use-tracker-state.ts  # localStorage state (ported from the reference)
└── lib/
    ├── constants.ts        # stages, skills, question bank, checklists (ported)
    ├── quotes.ts           # motivational quote engine
    ├── resume-score.ts     # deterministic resume scoring
    └── jobs/               # job types + providers
```

# QA CareerOS — QA Skill System

## The 8 categories

| Category | Example skills |
|---|---|
| Testing | Functional, Regression, Integration, System, UAT, Exploratory |
| Automation | Selenium, Playwright, Cypress, Appium |
| API | Postman, REST Assured, SOAP |
| Programming | Java, Python, JavaScript, TypeScript |
| Database | SQL, PostgreSQL, MySQL |
| Performance | JMeter, LoadRunner, k6 |
| DevOps | Jenkins, GitHub Actions, Docker, Kubernetes |
| Cloud | AWS, Azure, GCP |

## Skill levels (1–5)

| Level | Meaning |
|---|---|
| 1 | Beginner — can follow along |
| 2 | Basic — works with guidance |
| 3 | Working — independent, common tasks |
| 4 | Advanced — drives design, teaches others |
| 5 | Expert — deep mastery, recognized authority |

## Readiness score (deterministic, no AI)

`lib/readiness.ts`:

1. Per category: average `(level/5) * 85 + min(avgYears, 8) * 2`, capped at 100.
2. Total = weighted average across categories. Weights: Automation 1.3, API 1.2, Programming 1.2, Testing 1.1, Database 1.0, Performance 0.8, DevOps 0.7, Cloud 0.6.
3. **The score explains itself**: weakest categories (<70) become the "Why N?" sentence.

Example:

> Your automation and API testing are strong, but DevOps and Cloud are limiting your match with senior SDET roles.

## Match score (deterministic, no AI)

`lib/match.ts` — compares the user's skill profile against a job's required skills:

1. Per category: coverage = matched required skills / required skills in that category → 0–100.
2. Total = weighted average of category coverage (weights: Automation 1.4, API 1.3, Programming 1.3, Database 1.1, Testing 1.0, Performance 0.9, DevOps 0.8, Cloud 0.7).
3. Output: `total`, `breakdown[]`, plus:
   - **Strong** — owned at level ≥3
   - **Partial** — owned at level 1–2
   - **Missing** — not owned

## Skill gap intelligence (pattern)

For a set of saved jobs, count how often each required skill appears that the user
owns at level <3 (or not at all). High frequency + low level → recommended skill
with priority (e.g. "Playwright appears in 50% of your target jobs — HIGH"). V2
adds the full gap page and learning plans; the match engine already exposes the
data needed to compute it.

## Job DNA

Each analyzed job produces demand bars across the 8 categories (keyword
classification of required/preferred skills, tools, languages, cloud/devops).
Used to compare jobs visually and spot what a target market wants.

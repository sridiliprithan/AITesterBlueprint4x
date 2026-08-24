# QA CareerOS — Development Roadmap

## V1 — Foundation (this build ✅)

- [x] Project setup: Next.js 16 + TS + Tailwind v4 + shadcn/ui
- [x] Design system + AppShell (sidebar, topbar, mobile bottom nav, themes)
- [x] Database: Prisma 7 + SQLite (Postgres-ready schema), seed
- [x] Dashboard (KPIs, funnel, readiness, action center, quotes)
- [x] Applications (kanban + table + calendar + detail)
- [x] Job Analyzer (extraction, match, DNA)
- [x] QA Skills profile
- [x] AI Career Coach (mock + openai-compatible)
- [x] Settings (profile, theme, AI provider)
- [x] `/docs` + `SKILL.md` + README

## V1.5 — QA Intelligence

- [ ] Skill gap intelligence page (frequency × level → recommended skills + learning plan)
- [ ] Saved jobs library UI (list/detail/compare of analyzed jobs)
- [ ] Job DNA comparison across saved jobs
- [ ] Match score editing + re-scoring when skills change

## V2 — Career Coach

- [ ] Interview Coach (per-application question banks from the JD)
- [ ] Mock Interview (interactive Q&A flow with scoring + "areas to improve")
- [ ] Bug Lab (scenario → defect report → AI quality score by field)
- [ ] AI Career Coach enhancements (resume review, strategy analysis)

## V2.5 — Analytics

- [ ] Application analytics (over time, response/interview/offer/rejection rates)
- [ ] QA market insights (most-requested skills/tools/languages from saved jobs)
- [ ] Personal insights ("your interview rate increased 14% after updating your resume")

## V3 — Advanced (potential)

- [ ] Resume tailoring
- [ ] Job URL parsing (fetch JD from URL)
- [ ] Browser extension
- [ ] Email integration (follow-ups)
- [ ] Calendar integration (interview reminders)
- [ ] Job recommendations
- [ ] Voice mock interviews
- [ ] Automated follow-up suggestions

## Cross-cutting

- [ ] Real auth (Auth.js/Clerk/Supabase Auth) replacing the single seeded user
- [ ] PostgreSQL migration (steps in DATABASE_SCHEMA.md § Migration path)
- [ ] Deploy to Vercel
- [ ] Real AI provider keys documented in Settings (GROQ free tier works)

## Product rule for every item

> Does this help a QA engineer get a better job?

If not, don't add it just because AI can do it.

# QA CareerOS — Features (V1)

## 1. Dashboard `/dashboard`

| feature | detail |
|---|---|
| Quote banner | Time-of-day greeting + context-aware quote (dashboard/QA humor blend) |
| KPI cards | Applications, Interviews, Offers, Avg Match — count-up animation, clickable |
| Application funnel | Recharts funnel: Wishlist → Applied → Screening → Interview → Offer → Accepted |
| QA Readiness | Radial gauge + "Why N?" explanation + 8 category breakdown bars |
| Action center | Follow-up reminders, upcoming interviews, analyze-job CTA, skill-gap hints |

## 2. Applications `/applications`

- **Kanban** — 8 columns (Wishlist…Withdrawn), dnd-kit drag-and-drop with optimistic stage update, persisted via `PATCH /api/applications/[id]/stage`
- **Table** — sortable-ish responsive table with match rings
- **Calendar** — month grid of application dates
- **Add application** dialog (company, role, location, salary, URL, JD, stage)
- **Detail `/applications/[id]`** — overview (meta + match ring), job description, timeline (add events), notes (add), contacts (add), AI actions (follow-up draft, interview prep)

## 3. Job Analyzer `/job-analyzer`

- Paste a JD (≥20 chars), "Use sample JD" helper
- **AI extraction** → role, company, experience, location, salary, required/preferred skills, responsibilities, tools, languages, cloud/devops (Zod-validated both ways)
- **Match score** → deterministic engine vs. user skill profile: total %, per-category breakdown, strong/partial/missing chips
- **Job DNA** → demand bars per category (Automation, API, Programming, DevOps, Cloud, Testing, Performance, Database)
- Saves to SavedJob with extracted JSON + matchScore

## 4. QA Skills `/skills`

- Add skill (category, name, level 1–5)
- Per-skill level dots (click to change) and delete on hover
- Category cards for all 8 categories
- Readiness recomputes server-side on each change

## 5. AI Career Coach `/career-coach`

- Chat UI with suggestion chips, typing indicator, Enter-to-send
- Context: sanitized skill summary + per-stage application counts (never raw notes)
- Streaming-free mock or openai-compatible provider

## 6. Settings `/settings`

- Profile (name, title, location, bio) → `PATCH /api/user`
- Appearance (dark/light)
- AI provider (mock | openai-compatible + base URL/key/model → session localStorage)

## Acceptance criteria (functional)

- [ ] Dashboard shows seeded KPIs/funnel/readiness with animations
- [ ] Kanban drag updates stage and persists after refresh
- [ ] Analyzer returns structured extraction with mock provider (no key)
- [ ] Match breakdown + skill gaps render
- [ ] Skills editable; readiness score updates
- [ ] Theme toggle works in dark + light
- [ ] Mobile width shows bottom nav
- [ ] Detail page AI actions respond

## Acceptance criteria (UI quality)

- [ ] Loading skeletons everywhere data loads
- [ ] Empty states with next action
- [ ] Error states recoverable
- [ ] Hover/focus-visible on all interactive elements
- [ ] Consistent spacing/typography hierarchy
- [ ] No generic default styling left
- [ ] Animations subtle + reduced-motion-safe
- [ ] Both themes pass contrast

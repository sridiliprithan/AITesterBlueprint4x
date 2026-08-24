# QA CareerOS — UI/UX Guidelines

These rules exist to keep QA CareerOS from looking like a generic dashboard/CRUD app.
Every screen must hold the premium SaaS + developer-tool bar (Linear/Vercel direction).

## Visual language

### Color

- **Base:** near-black `oklch(0.13 0.008 285)` in dark mode, near-white in light.
- **Surfaces:** slate grays — cards sit one step above the background.
- **Accent:** indigo→violet, used **sparingly**: primary CTAs, active nav, score rings, focus rings.
- **Semantic:** green = success, amber = warning, red = error, blue = info. Used for data, not decoration.
- Never rainbow charts. Charts use the semantic palette, not a full rainbow.

### Typography

- Inter (via `next/font/google`), one scale: display / title / body / caption.
- Tracking-tight on headings, tabular-nums for all scores and counts (so digits don't jitter).
- Max line length ~65ch for reading text.

### Spacing & shape

- 4px spacing base; cards use `rounded-xl` (0.625rem radius token).
- One border style: `border` (subtle, `white/10` in dark).
- Shadows only on hover / drag-overlay, never resting.

## The anti-generic-CRUD contract

Every interactive surface must cover **all states**:

1. **Loading** — skeletons matching the final layout. No spinner-only pages.
2. **Empty** — icon + message + a next action (e.g. "Add your first application").
3. **Error** — inline, recoverable (retry button where sensible).
4. **Hover** — consistent affordance (lift, border tint, background shift).
5. **Focus** — visible focus-visible ring on every keyboard-navigable element.
6. **Pressed/active** — feedback on click.

Shared components that enforce this live in `src/components/shared/`:
`PageHeader`, `EmptyState`, `ErrorState`, `LoadingButton`, `Skeleton`/`CardSkeleton`.

## Motion

- Subtle and purposeful: page transitions, card hover lift, count-up numbers,
  animated readiness ring, kanban drag ghost, AI typing indicator.
- Respect `prefers-reduced-motion` (framer-motion does by default when configured).
- No bouncing, no auto-playing, no decorative loop animations.

## Layout

### Desktop (lg+)

- Fixed left sidebar (240px) with full navigation; content column with sticky topbar.

### Tablet (md–lg)

- Collapsed rail / condensed topbar; no bottom nav yet.

### Mobile (<lg)

- Bottom navigation: Home | Jobs | AI | Interview | Profile.
- Core functions must work on mobile: add job, update application, view detail, use the coach, view reminders.

## Themes

- **Dark mode is the default** (`next-themes`, class strategy).
- Light mode must pass the same state/contrast checklist — no unreadable grays.

## Charts

- Recharts only, themed with design tokens (`var(--primary)`, `var(--success)`, …).
- Charts are supplementary: the number and the interpretation matter more than the chart.

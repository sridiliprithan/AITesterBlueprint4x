// Context-aware motivational quotes — shown on the dashboard and in the background
// of key moments (rejection, interview, offer, learning).

export type QuoteContext = "dashboard" | "rejection" | "interview" | "learning" | "offer" | "qa";

const QUOTES: Record<QuoteContext, string[]> = {
  dashboard: [
    "Every test you write makes you better at finding what others miss.",
    "Quality is never an accident; it is always the result of intelligent effort.",
    "Your future is built on the bugs you catch today.",
    "A methodical tester never leaves a stone unturned — or a defect undiscovered.",
    "The best way to predict your career is to prepare for it.",
  ],
  rejection: [
    "A rejection is a redirect, not a verdict.",
    "Every no brings you one interview closer to the right yes.",
    "The best testers iterate — apply the lesson, rerun the suite.",
    "Rejection is data. Collect it, learn from it, move on.",
  ],
  interview: [
    "You've prepared for this. Walk in like you've already passed.",
    "Interviews are just exploratory testing of a company.",
    "Confidence comes from preparation. You've done the work.",
    "Be the candidate who asks better questions than the interviewer.",
  ],
  learning: [
    "A skill you learn today is a match score you raise tomorrow.",
    "Growth is incremental — one level at a time.",
    "Every framework you master expands the jobs you can reach.",
    "Practice isn't what you do once; it's what you do repeatedly.",
  ],
  offer: [
    "You didn't just find the bug — you found the breakthrough. Congratulations!",
    "An offer is proof that your preparation paid off.",
    "Celebrate this milestone. You earned it.",
    "Now negotiate like you tested: methodically, with evidence.",
  ],
  qa: [
    "A bug found today is a production incident avoided tomorrow.",
    "It's not a bug — it's an undocumented feature. (You know better.)",
    "QA engineers don't find faults; they prevent disasters.",
    "Works on my machine — said no good QA engineer ever.",
  ],
};

function pick(arr: string[], seed: number): string {
  return arr[Math.abs(seed) % arr.length];
}

// A stable seed for the server render so SSR and the first client render agree.
const SSR_SEED = 42;

export function getQuote(context: QuoteContext = "dashboard", seed = SSR_SEED): string {
  // occasionally blend QA humor into the dashboard
  if (context === "dashboard" && seed % 5 === 0) {
    return pick(QUOTES.qa, Math.floor(seed / 7));
  }
  return pick(QUOTES[context], Math.floor(seed / 13));
}

// Client-only random quote picker — used after mount to avoid hydration mismatches.
export function getRandomQuote(context: QuoteContext = "dashboard"): string {
  return getQuote(context, Date.now());
}

export const QUOTE_BY_EVENT: Record<"rejected" | "offer" | "interview", QuoteContext> = {
  rejected: "rejection",
  offer: "offer",
  interview: "interview",
};

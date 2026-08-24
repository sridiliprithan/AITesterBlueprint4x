export type QuoteContext = "dashboard" | "rejection" | "interview" | "learning" | "offer" | "inactivity" | "qa";

const QUOTES: Record<QuoteContext, string[]> = {
  dashboard: [
    "Every test you write makes you better at finding what others miss.",
    "Quality is never an accident; it is always the result of intelligent effort.",
    "Your future is built on the bugs you catch today.",
    "A methodical tester never leaves a stone unturned — or a defect undiscovered.",
  ],
  rejection: [
    "A rejection is a redirect, not a verdict.",
    "Every no brings you one interview closer to the right yes.",
    "The best testers iterate — apply the lesson, rerun the suite.",
  ],
  interview: [
    "You've prepared for this. Walk in like you've already passed.",
    "Interviews are just exploratory testing of a company.",
    "Confidence comes from preparation. You've done the work.",
  ],
  learning: [
    "A skill you learn today is a match score you raise tomorrow.",
    "Growth is incremental — one level at a time.",
    "Every framework you master expands the jobs you can reach.",
  ],
  offer: [
    "You didn't just find the bug — you found the breakthrough. Congratulations!",
    "An offer is proof that your preparation paid off.",
    "Celebrate this milestone. You earned it.",
  ],
  inactivity: [
    "A career search is a marathon — a small step today keeps the momentum.",
    "Even one application a day compounds into a breakthrough.",
    "Don't let the wishlist stay a wishlist. Apply to one job today.",
  ],
  qa: [
    "A bug found today is a production incident avoided tomorrow.",
    "It's not a bug — it's an undocumented feature. (You know better.)",
    "QA engineers don't find faults; they prevent disasters.",
    "Works on my machine — said no good QA engineer ever.",
  ],
};

function pick(arr: string[], seed: number): string {
  return arr[seed % arr.length];
}

export function getQuote(context: QuoteContext = "dashboard", seed = Date.now()): string {
  // blend QA humor in occasionally
  if (context === "dashboard" && seed % 5 === 0) {
    return pick(QUOTES.qa, Math.floor(seed / 7));
  }
  return pick(QUOTES[context], Math.floor(seed / 13));
}

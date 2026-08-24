import { createProvider } from "@/lib/ai/provider";
import { jobExtractionSchema, coachReplySchema } from "@/lib/ai/schemas";
import type { JobExtraction } from "@/types";

/**
 * AI service — the single entry point for AI features.
 * CRITICAL RULE: this module has NO database access and never imports Prisma.
 * It returns structured data only; routes validate, then persist via repositories.
 */

export type AIConfig = {
  provider: string;
  baseUrl?: string;
  apiKey?: string;
  model?: string;
};

function getConfig(overrides?: Partial<AIConfig>): AIConfig {
  return {
    provider: process.env.AI_PROVIDER ?? "mock",
    baseUrl: process.env.AI_BASE_URL ?? "",
    apiKey: process.env.AI_API_KEY ?? "",
    model: process.env.AI_MODEL ?? "",
    ...overrides,
  };
}

export async function extractJob(jd: string, configOverrides?: Partial<AIConfig>): Promise<JobExtraction> {
  const config = getConfig(configOverrides);
  const provider = createProvider(config);

  const system =
    "You are a job description analyzer for QA engineers. Extract structured data from the job description. " +
    "Return ONLY valid JSON matching this shape: " +
    '{"role":string,"company":string,"experience":string,"location":string,"salary":string,' +
    '"requiredSkills":string[],"preferredSkills":string[],"responsibilities":string[],' +
    '"testingTools":string[],"programmingLanguages":string[],"cloudDevOps":string[]}. ' +
    'Use "" for unknown fields and [] for unknown lists.';

  const raw = await provider.chat(
    [
      { role: "system", content: system },
      { role: "user", content: `Extract the job details from this description:\n\n${jd}` },
    ],
    { json: true }
  );

  // Strip code fences if present, then validate
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = jobExtractionSchema.parse(JSON.parse(cleaned));
  return parsed;
}

export async function coachReply(
  userMessage: string,
  context: { skills: string; applicationSummary: string },
  configOverrides?: Partial<AIConfig>
): Promise<string> {
  const config = getConfig(configOverrides);
  const provider = createProvider(config);

  const system =
    "You are QA CareerOS's AI career coach for QA engineers and SDETs. You help with job search strategy, " +
    "interview prep, skill gaps, resumes, and career transitions. Be concise, specific, and encouraging. " +
    "Use the user's skill profile and application context when relevant. Never invent data about them.";

  const raw = await provider.chat([
    { role: "system", content: system },
    {
      role: "user",
      content: `User skill profile: ${context.skills}\n\nApplication status: ${context.applicationSummary}\n\nQuestion: ${userMessage}`,
    },
  ]);

  const parsed = coachReplySchema.safeParse({ reply: raw });
  return parsed.success ? parsed.data.reply : raw;
}

export function getProviderName(configOverrides?: Partial<AIConfig>): string {
  return getConfig(configOverrides).provider;
}

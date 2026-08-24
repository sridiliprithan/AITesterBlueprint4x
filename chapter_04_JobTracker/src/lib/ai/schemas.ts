import { z } from "zod";

// Structured-output schemas — every AI response is validated against one of these
// before it can reach the UI or the database.
export const jobExtractionSchema = z.object({
  role: z.string(),
  company: z.string(),
  experience: z.string(),
  location: z.string(),
  salary: z.string(),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  responsibilities: z.array(z.string()),
  testingTools: z.array(z.string()),
  programmingLanguages: z.array(z.string()),
  cloudDevOps: z.array(z.string()),
});

export const coachReplySchema = z.object({
  reply: z.string(),
});

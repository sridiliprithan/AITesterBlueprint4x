import { z } from "zod";
import { ApplicationStage, ContactType, SkillCategory } from "@prisma/client";

export const createApplicationSchema = z.object({
  company: z.string().min(1).max(100),
  role: z.string().min(1).max(150),
  location: z.string().max(100).optional(),
  salary: z.string().max(100).optional(),
  jobUrl: z.string().url().optional().or(z.literal("")),
  jobDescription: z.string().max(20000).optional(),
  stage: z.nativeEnum(ApplicationStage),
  matchScore: z.number().int().min(0).max(100).optional(),
  appliedAt: z.string().optional().nullable(),
});

export const updateApplicationSchema = createApplicationSchema.partial();

export const updateStageSchema = z.object({
  stage: z.nativeEnum(ApplicationStage),
});

export const analyzeJobSchema = z.object({
  jd: z.string().min(20, "Job description is too short — paste at least a paragraph."),
});

export const matchScoreSchema = z.object({
  requiredSkills: z.array(z.string()).min(1),
});

export const coachSchema = z.object({
  message: z.string().min(1).max(4000),
});

export const addContactSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.nativeEnum(ContactType),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(50).optional(),
});

export const addTimelineSchema = z.object({
  title: z.string().min(1).max(200),
  date: z.string().optional(),
  description: z.string().max(1000).optional(),
});

export const addNoteSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const upsertSkillSchema = z.object({
  category: z.nativeEnum(SkillCategory),
  name: z.string().min(1).max(100),
  level: z.number().int().min(1).max(5),
  years: z.number().min(0).max(50).optional(),
});

export const deleteSkillSchema = z.object({
  name: z.string().min(1).max(100),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  title: z.string().max(100).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  bio: z.string().max(1000).optional().nullable(),
});

import { z } from "zod";
import { ASSESSMENT_STATUSES, STAGES } from "./types.js";

export const createCandidateSchema = z.object({
  name: z.string().min(1),
  stage: z.enum(STAGES).default("APPLYING"),
  applicationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  overallScore: z.number().min(0).max(5),
  isReferred: z.boolean(),
  assessmentStatus: z.enum(ASSESSMENT_STATUSES),
});

export const updateCandidateSchema = createCandidateSchema.partial();

export const updateStageSchema = z.object({
  stage: z.enum(STAGES),
});

import { z } from "zod";

export const createSurveySchema = z.object({
  villaId: z.string().min(1),
  surveyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  notes: z.string().max(500).optional(),
});

export const reviewSurveySchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});
import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const createSurveySchema = z.object({
  villaId: z.string().min(1),
  surveyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  startTime: z.string().regex(timeRegex, "Format waktu mulai harus HH:mm"),
  endTime: z.string().regex(timeRegex, "Format waktu selesai harus HH:mm"),
  notes: z.string().max(500).optional(),
});

export const reviewSurveySchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});
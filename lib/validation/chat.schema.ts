import { z } from "zod";

export const startConversationSchema = z.object({
  villaId: z.string().min(1),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1, "Pesan tidak boleh kosong").max(2000),
});

export const createPriceOfferSchema = z.object({
  offeredPrice: z.number().positive("Harga penawaran harus lebih dari 0"),
  validHours: z.number().int().min(1).max(168).default(24),
  notes: z.string().max(500).optional(),
});

export const respondPriceOfferSchema = z.object({
  decision: z.enum(["ACCEPTED", "REJECTED"]),
});
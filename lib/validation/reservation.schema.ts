import { z } from "zod";

export const CUSTOM_PAYMENT_METHOD_IDS = [
  "VA_BCA",
  "VA_BNI",
  "VA_BRI",
  "VA_PERMATA",
  "MANDIRI_BILL",
  "QRIS",
] as const;

export const createReservationSchema = z.object({
  villaId: z.string().min(1),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format check-in harus YYYY-MM-DD"),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format check-out harus YYYY-MM-DD"),
  guestCount: z.number().int().positive(),
  offerId: z.string().optional(),
  voucherCode: z.string().optional(),
  paymentMethod: z.enum(CUSTOM_PAYMENT_METHOD_IDS, {
    message: "Silakan pilih metode pembayaran yang tersedia.",
  }),
});

export const confirmPaymentSchema = z.object({
  transactionCode: z.string().min(1),
  paymentProofUrl: z.string().url().optional(),
});

export const cancelPaymentSchema = z.object({
  reason: z.string().trim().max(255, "Alasan maksimal 255 karakter").optional(),
});

export const changePaymentMethodSchema = z.object({
  paymentMethod: z.enum(CUSTOM_PAYMENT_METHOD_IDS, {
    message: "Silakan pilih metode pembayaran yang tersedia.",
  }),
});
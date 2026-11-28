import { z } from "zod";

export const createReservationSchema = z.object({
  villaId: z.string().min(1),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format check-in harus YYYY-MM-DD"),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format check-out harus YYYY-MM-DD"),
  guestCount: z.number().int().positive(),
  offerId: z.string().optional(),
  voucherCode: z.string().optional(),
  paymentMethod: z.string().min(2, "Metode pembayaran wajib dipilih"),
});

export const confirmPaymentSchema = z.object({
  transactionCode: z.string().min(1),
  paymentProofUrl: z.string().url().optional(),
});
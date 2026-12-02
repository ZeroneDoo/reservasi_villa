import { z } from "zod";

export const updateAdminUserStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED", "BANNED"]),
});

export const createAdminVoucherSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Kode voucher minimal 3 karakter.")
      .max(30)
      .transform((val) => val.toUpperCase()),
    name: z.string().trim().min(3, "Nama voucher minimal 3 karakter.").max(120),
    discountType: z.enum(["PERCENTAGE", "FIXED"]),
    discountValue: z.coerce
      .number()
      .positive("Nilai diskon harus lebih dari 0."),
    maxDiscount: z.coerce.number().positive().nullable().optional(),
    minTransaction: z.coerce.number().min(0).default(0),
    quota: z.coerce.number().int().min(1, "Kuota voucher minimal 1."),
    validFrom: z.string().min(1, "Tanggal mulai berlaku wajib diisi."),
    validUntil: z.string().min(1, "Tanggal berakhir wajib diisi."),
    visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
  })
  .refine((data) => new Date(data.validUntil) > new Date(data.validFrom), {
    message: "Tanggal berakhir harus setelah tanggal mulai berlaku.",
    path: ["validUntil"],
  });

export const updateAdminVoucherStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
import { z } from "zod";

export const updateCustomerProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter.")
    .optional(),
  phoneNumber: z.preprocess(
    (val) => {
      if (typeof val === "string") {
        const trimmed = val.trim();
        return trimmed === "" ? null : trimmed;
      }
      return val;
    },
    z
      .string()
      .regex(
        /^[0-9+\-\s().]{8,25}$/,
        "Nomor telepon harus berisi 8 hingga 25 karakter (angka, spasi, +, -, atau tanda kurung)."
      )
      .nullable()
      .optional()
  ),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).nullable().optional(),
  avatar: z.string().trim().min(1).nullable().optional(),
});

export const updateCustomerCredentialsSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Format alamat email tidak valid."),
    currentPassword: z
      .string()
      .min(1, "Kata sandi saat ini wajib diisi untuk memverifikasi perubahan."),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(72, "Kata sandi baru maksimal 72 karakter.")
      .refine(
        (val) => /[A-Za-z]/.test(val) && /[0-9]/.test(val),
        "Kata sandi baru harus mengandung kombinasi huruf dan angka."
      )
      .optional(),
    confirmNewPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword) {
      if (data.newPassword === data.currentPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newPassword"],
          message: "Kata sandi baru harus berbeda dari kata sandi saat ini.",
        });
      }

      if (!data.confirmNewPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["confirmNewPassword"],
          message: "Konfirmasi kata sandi baru wajib diisi.",
        });
      } else if (data.newPassword !== data.confirmNewPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["confirmNewPassword"],
          message: "Konfirmasi kata sandi tidak cocok dengan kata sandi baru.",
        });
      }
    } else if (data.confirmNewPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["newPassword"],
        message: "Isi kata sandi baru terlebih dahulu.",
      });
    }
  });

export type UpdateCustomerProfileInput = z.infer<
  typeof updateCustomerProfileSchema
>;
export type UpdateCustomerCredentialsInput = z.infer<
  typeof updateCustomerCredentialsSchema
>;
import { z } from "zod";

const staticDocumentUrlSchema = z
  .string()
  .min(1, "Berkas dokumen wajib diunggah")
  .refine(
    (val) =>
      val.startsWith("/uploads/") ||
      val.startsWith("/assets/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Path atau URL dokumen tidak valid"
  );

const kycDocumentItemSchema = z.object({
  documentType: z.enum(["KTP", "NPWP"]),
  fileUrl: staticDocumentUrlSchema,
  fileName: z.string().min(1, "Nama berkas wajib diisi"),
});

export const submitOwnerApplicationSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  identityNumber: z
    .string()
    .regex(/^\d{16}$/, "NIK harus terdiri dari 16 digit angka"),
  documents: z
    .array(kycDocumentItemSchema)
    .length(2, "Wajib melampirkan 2 dokumen: KTP dan NPWP")
    .refine(
      (docs) =>
        docs.some((d) => d.documentType === "KTP") &&
        docs.some((d) => d.documentType === "NPWP"),
      "Dokumen KTP dan NPWP wajib dilengkapi keduanya"
    ),
});

export const reviewOwnerApplicationSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});
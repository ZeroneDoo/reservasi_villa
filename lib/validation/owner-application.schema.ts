import { z } from "zod";

export const submitOwnerApplicationSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  identityNumber: z.string().min(8, "Nomor identitas tidak valid"),
  documents: z
    .array(
      z.object({
        documentType: z.enum(["KTP", "NPWP", "PROPERTY_DEED", "OTHER"]),
        fileUrl: z.string().url("URL dokumen tidak valid"),
        fileName: z.string().min(1, "Nama file wajib diisi"),
      })
    )
    .min(1, "Minimal satu dokumen wajib diunggah"),
});

export const reviewOwnerApplicationSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});
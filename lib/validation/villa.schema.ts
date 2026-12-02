import { z } from "zod";

const time24HourRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const villaPhotoUrlSchema = z
  .string()
  .min(1, "Foto villa wajib diunggah")
  .refine(
    (val) =>
      val.startsWith("/uploads/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Path atau URL foto tidak valid"
  );

  const assetPathOrUrlSchema = z
  .string()
  .min(1, "Berkas wajib diisi")
  .refine(
    (val) =>
      val.startsWith("/uploads/") ||
      val.startsWith("/assets/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Path atau URL berkas tidak valid"
  );

  export const villaDocumentSchema = z.object({
    documentType: z.enum([
      "AKTA_JUAL_BELI",
      "SHM",
      "IMB_PBG",
      "SURAT_KUASA",
      "OTHER",
    ]),
    documentNumber: z.string().max(120).optional(),
    fileUrl: assetPathOrUrlSchema,
    fileName: z.string().min(1, "Nama berkas dokumen wajib diisi").max(255),
  });

export const villaFilterQuerySchema = z.object({
  query: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minGuests: z.coerce.number().int().positive().optional(),
  facilityIds: z
    .string()
    .transform((val) => val.split(",").filter(Boolean))
    .optional(),
});

export const createVillaSchema = z.object({
  name: z.string().min(3, "Nama villa minimal 3 karakter"),
  description: z.string().min(20, "Deskripsi villa minimal 20 karakter"),
  address: z.string().min(10, "Alamat lengkap wajib diisi"),
  pricePerNight: z.number().positive("Harga per malam harus lebih dari 0"),
  guestCapacity: z.number().int().positive(),
  bedroomCount: z.number().int().positive(),
  bathroomCount: z.number().int().positive(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  checkInTime: z
    .string()
    .regex(time24HourRegex, "Format jam check-in harus HH:mm (contoh: 14:00)")
    .default("14:00"),
  checkOutTime: z
    .string()
    .regex(time24HourRegex, "Format jam check-out harus HH:mm (contoh: 12:00)")
    .default("12:00"),
  cancellationDeadlineDays: z.number().int().min(0).default(3),
  photos: z
    .array(
      z.object({
        photoUrl: villaPhotoUrlSchema,
        caption: z.string().optional(),
        isThumbnail: z.boolean().default(false),
        sortOrder: z.number().int().nonnegative().default(0),
      })
    )
    .min(1, "Minimal satu foto villa wajib diunggah"),
  documents: z
    .array(villaDocumentSchema)
    .min(
      1,
      "Minimal satu dokumen akta atau bukti legalitas properti wajib diunggah"
    ),
  facilities: z
    .array(
      z.object({
        facilityId: z.string().min(1),
        notes: z.string().optional(),
      })
    )
    .default([]),
});

export const moderateVillaSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});
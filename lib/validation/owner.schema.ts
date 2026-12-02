import { z } from "zod";
import { villaDocumentSchema } from "./villa.schema";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const villaPhotoUrlSchema = z
  .string()
  .min(1, "Foto villa wajib tersedia.")
  .refine(
    (val) =>
      val.startsWith("/uploads/") ||
      val.startsWith("/assets/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    "Path atau URL foto tidak valid."
  );

export const updateOwnerVillaSchema = z.object({
  name: z.string().min(3, "Nama villa minimal 3 karakter.").max(150),
  description: z.string().min(20, "Deskripsi villa minimal 20 karakter."),
  address: z.string().min(10, "Alamat lengkap minimal 10 karakter."),
  pricePerNight: z.coerce
    .number()
    .positive("Harga per malam harus lebih dari Rp0."),
  guestCapacity: z.coerce
    .number()
    .int()
    .min(1, "Kapasitas tamu minimal 1 orang."),
  bedroomCount: z.coerce
    .number()
    .int()
    .min(1, "Jumlah kamar minimal 1."),
  bathroomCount: z.coerce
    .number()
    .int()
    .min(1, "Jumlah kamar mandi minimal 1."),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  checkInTime: z
    .string()
    .regex(timeRegex, "Format jam check-in harus HH:mm (contoh: 14:00)."),
  checkOutTime: z
    .string()
    .regex(timeRegex, "Format jam check-out harus HH:mm (contoh: 12:00)."),
  cancellationDeadlineDays: z.coerce
    .number()
    .int()
    .min(0, "Batas pembatalan minimal 0 hari."),
  operationalStatus: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  photos: z
    .array(
      z.object({
        photoUrl: villaPhotoUrlSchema,
        caption: z.string().max(200).optional(),
        isThumbnail: z.boolean(),
        sortOrder: z.number().int().min(0),
      })
    )
    .min(1, "Minimal satu foto villa wajib tersedia."),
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
        notes: z.string().max(150).optional(),
      })
    )
    .default([]),
});

export const toggleVillaOperationalSchema = z.object({
  operationalStatus: z.enum(["ACTIVE", "INACTIVE"]),
});

export const createBlockedDateSchema = z
  .object({
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal mulai harus YYYY-MM-DD."),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal selesai harus YYYY-MM-DD."),
    reason: z.string().max(200).optional(),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "Tanggal selesai harus sama atau setelah tanggal mulai.",
    path: ["endDate"],
  });

export const updateOwnerReservationStatusSchema = z.object({
  status: z.enum(["CHECKED_IN", "COMPLETED"]),
});
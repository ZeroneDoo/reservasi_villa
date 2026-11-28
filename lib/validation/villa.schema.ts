import { z } from "zod";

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
  cancellationDeadlineDays: z.number().int().min(0).default(3),
  photos: z
    .array(
      z.object({
        photoUrl: z.string().url("URL foto tidak valid"),
        caption: z.string().optional(),
        isThumbnail: z.boolean().default(false),
        sortOrder: z.number().int().nonnegative().default(0),
      })
    )
    .min(1, "Minimal satu foto villa wajib diunggah"),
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
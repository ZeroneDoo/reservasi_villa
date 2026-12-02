import { z } from "zod";

export const createReviewSchema = z.object({
  reservationId: z.string().min(1, "ID reservasi wajib disertakan."),
  rating: z.coerce
    .number()
    .int("Rating harus berupa bilangan bulat.")
    .min(1, "Rating minimal 1 bintang.")
    .max(5, "Rating maksimal 5 bintang."),
  comment: z
    .string()
    .trim()
    .min(10, "Komentar ulasan minimal 10 karakter.")
    .max(1000, "Komentar ulasan maksimal 1000 karakter."),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
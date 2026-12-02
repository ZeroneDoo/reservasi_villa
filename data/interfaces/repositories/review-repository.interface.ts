import { ReviewEntity, VillaReviewSummary } from "@/data/models/review.model";

export interface ReservationReviewContext {
  id: string;
  userId: string;
  villaId: string;
  bookingCode: string;
  status: string;
  hasReview: boolean;
  villaName: string;
  villaSlug: string;
  ownerId: string;
  reviewerName: string;
}

export interface VillaRatingStat {
  averageRating: number;
  reviewCount: number;
}

export type VillaRatingStatsMap = Record<string, VillaRatingStat>;

export interface IReviewRepository {
  getReservationContext(
    reservationId: string
  ): Promise<ReservationReviewContext | null>;
  createReview(params: {
    reservationId: string;
    userId: string;
    rating: number;
    comment: string;
  }): Promise<ReviewEntity>;
  getSummaryByVillaSlug(slug: string): Promise<VillaReviewSummary | null>;
  getRatingStatsByVillaIds(
    villaIds: string[]
  ): Promise<VillaRatingStatsMap>;
}
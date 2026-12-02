export interface ReviewEntity {
  id: string;
  reservationId: string;
  userId: string;
  rating: number;
  comment: string;
  reviewDate: Date;
}

export interface PublicVillaReviewItem {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  reviewDate: string;
  stayPeriod: string;
}

export interface VillaReviewSummary {
  villaId: string;
  villaSlug: string;
  averageRating: number | null;
  reviewCount: number;
  ratingCounts: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews: PublicVillaReviewItem[];
}
import { prisma } from "@/infrastructure/database/prisma";
import {
  IReviewRepository,
  ReservationReviewContext,
  VillaRatingStatsMap,
} from "@/data/interfaces/repositories/review-repository.interface";
import {
  PublicVillaReviewItem,
  ReviewEntity,
  VillaReviewSummary,
} from "@/data/models/review.model";

function formatReviewerDisplayName(
  fullName?: string | null,
  email?: string
): string {
  const cleanName = fullName?.trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/);
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
  }
  if (email) {
    return email.split("@")[0];
  }
  return "Tamu VillaStay";
}

function formatStayMonthYear(dateValue: Date): string {
  return dateValue.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export class PrismaReviewRepository implements IReviewRepository {
  async getReservationContext(
    reservationId: string
  ): Promise<ReservationReviewContext | null> {
    const record = await prisma.reservation.findUnique({
      where: { id: reservationId },
      select: {
        id: true,
        userId: true,
        villaId: true,
        bookingCode: true,
        status: true,
        review: { select: { id: true } },
        villa: {
          select: {
            name: true,
            slug: true,
            ownerId: true,
          },
        },
        customer: {
          select: {
            email: true,
            profile: { select: { fullName: true } },
          },
        },
      },
    });

    if (!record) return null;

    return {
      id: record.id,
      userId: record.userId,
      villaId: record.villaId,
      bookingCode: record.bookingCode,
      status: record.status,
      hasReview: Boolean(record.review),
      villaName: record.villa.name,
      villaSlug: record.villa.slug,
      ownerId: record.villa.ownerId,
      reviewerName: formatReviewerDisplayName(
        record.customer.profile?.fullName,
        record.customer.email
      ),
    };
  }

  async createReview(params: {
    reservationId: string;
    userId: string;
    rating: number;
    comment: string;
  }): Promise<ReviewEntity> {
    const created = await prisma.review.create({
      data: {
        reservationId: params.reservationId,
        userId: params.userId,
        rating: params.rating,
        comment: params.comment,
      },
    });

    return {
      id: created.id,
      reservationId: created.reservationId,
      userId: created.userId,
      rating: created.rating,
      comment: created.comment,
      reviewDate: created.reviewDate,
    };
  }

  async getSummaryByVillaSlug(slug: string): Promise<VillaReviewSummary | null> {
    const targetVilla = await prisma.villa.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
      },
    });

    if (!targetVilla) return null;

    const records = await prisma.review.findMany({
      where: {
        reservation: {
          villaId: targetVilla.id,
        },
      },
      include: {
        customer: {
          select: {
            email: true,
            profile: { select: { fullName: true } },
          },
        },
        reservation: {
          select: {
            checkInDate: true,
          },
        },
      },
      orderBy: { reviewDate: "desc" },
    });

    const ratingCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let sum = 0;
    const reviews: PublicVillaReviewItem[] = records.map((item) => {
      const clampedRating = Math.min(5, Math.max(1, item.rating)) as
        | 1
        | 2
        | 3
        | 4
        | 5;
      ratingCounts[clampedRating] += 1;
      sum += clampedRating;

      return {
        id: item.id,
        reviewerName: formatReviewerDisplayName(
          item.customer.profile?.fullName,
          item.customer.email
        ),
        rating: clampedRating,
        comment: item.comment,
        reviewDate: item.reviewDate.toISOString(),
        stayPeriod: formatStayMonthYear(item.reservation.checkInDate),
      };
    });

    const reviewCount = reviews.length;
    const averageRating =
      reviewCount > 0 ? Math.round((sum / reviewCount) * 10) / 10 : null;

    return {
      villaId: targetVilla.id,
      villaSlug: targetVilla.slug,
      averageRating,
      reviewCount,
      ratingCounts,
      reviews,
    };
  }

  async getRatingStatsByVillaIds(
    villaIds: string[]
  ): Promise<VillaRatingStatsMap> {
    const result: VillaRatingStatsMap = {};
    if (villaIds.length === 0) return result;

    const reviews = await prisma.review.findMany({
      where: {
        reservation: {
          villaId: { in: villaIds },
        },
      },
      select: {
        rating: true,
        reservation: {
          select: { villaId: true },
        },
      },
    });

    const totals: Record<string, { sum: number; count: number }> = {};
    for (const r of reviews) {
      const vId = r.reservation.villaId;
      if (!totals[vId]) {
        totals[vId] = { sum: 0, count: 0 };
      }
      totals[vId].sum += r.rating;
      totals[vId].count += 1;
    }

    for (const villaId of Object.keys(totals)) {
      const stats = totals[villaId];
      result[villaId] = {
        averageRating: Math.round((stats.sum / stats.count) * 10) / 10,
        reviewCount: stats.count,
      };
    }

    return result;
  }
}
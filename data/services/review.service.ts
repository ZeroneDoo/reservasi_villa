import { IReviewRepository } from "@/data/interfaces/repositories/review-repository.interface";
import { ReviewEntity, VillaReviewSummary } from "@/data/models/review.model";
import { NotificationDispatcherService } from "@/data/services/notification-dispatcher.service";
import { AppError } from "@/lib/errors/app-error";

export class ReviewService {
  constructor(
    private readonly reviewRepository: IReviewRepository,
    private readonly notificationDispatcher: NotificationDispatcherService
  ) {}

  async submitReview(params: {
    userId: string;
    reservationId: string;
    rating: number;
    comment: string;
  }): Promise<ReviewEntity> {
    const context = await this.reviewRepository.getReservationContext(
      params.reservationId
    );

    if (!context) {
      throw new AppError("Data reservasi tidak ditemukan.", 404);
    }

    if (context.userId !== params.userId) {
      throw new AppError("Anda tidak memiliki akses untuk mengulas reservasi ini.", 403);
    }

    if (context.status !== "COMPLETED") {
      throw new AppError(
        "Ulasan hanya dapat dikirim setelah status reservasi selesai (COMPLETED).",
        400
      );
    }

    if (context.hasReview) {
      throw new AppError(
        "Reservasi ini sudah pernah diulas. Setiap reservasi hanya memiliki satu ulasan.",
        409
      );
    }

    const created = await this.reviewRepository.createReview({
      reservationId: params.reservationId,
      userId: params.userId,
      rating: params.rating,
      comment: params.comment.trim(),
    });

    await this.notificationDispatcher.notifyNewVillaReview({
      ownerId: context.ownerId,
      villaId: context.villaId,
      villaName: context.villaName,
      villaSlug: context.villaSlug,
      reviewerName: context.reviewerName,
      rating: created.rating,
      comment: created.comment,
    });

    return created;
  }

  async getVillaReviewsBySlug(slug: string): Promise<VillaReviewSummary> {
    const summary = await this.reviewRepository.getSummaryByVillaSlug(slug);
    if (!summary) {
      throw new AppError("Villa tidak ditemukan.", 404);
    }
    return summary;
  }
}
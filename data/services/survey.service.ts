import { CreateSurveyRequestDTO, ReviewSurveyRequestDTO } from "@/data/dto/survey.dto";
import { ISurveyRepository } from "@/data/interfaces/repositories/survey-repository.interface";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { SurveyRequestEntity } from "@/data/models/survey.model";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { NotificationDispatcherService } from "./notification-dispatcher.service";

export class SurveyService {
  constructor(
    private readonly surveyRepository: ISurveyRepository,
    private readonly villaRepository: IVillaRepository,
    private readonly notificationDispatcher?: NotificationDispatcherService
  ) {}

  private parseDateUTC(dateStr: string): Date {
    const parsed = new Date(`${dateStr}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError("Format tanggal survey tidak valid (gunakan YYYY-MM-DD).", 400);
    }
    return parsed;
  }

  private formatDateID(date: Date): string {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

	async getUserSurveys(userId: string): Promise<SurveyRequestEntity[]> {
		return this.surveyRepository.findByUserId(userId);
	}

  async requestSurvey(payload: CreateSurveyRequestDTO): Promise<SurveyRequestEntity> {
    const villa = await this.villaRepository.findById(payload.villaId);
    if (!villa || villa.verificationStatus !== "APPROVED" || villa.operationalStatus !== "ACTIVE") {
      throw new AppError("Villa tidak tersedia untuk pengajuan survey.", 404);
    }

    if (villa.ownerId === payload.userId) {
      throw new AppError("Anda tidak dapat mengajukan survey ke villa milik sendiri.", 400);
    }

    const surveyDate = this.parseDateUTC(payload.surveyDate);
    const todayUTC = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");
    if (surveyDate < todayUTC) {
      throw new AppError("Tanggal survey tidak boleh di masa lalu.", 400);
    }

    if (payload.startTime >= payload.endTime) {
      throw new AppError("Waktu selesai survey harus lebih besar dari waktu mulai.", 400);
    }

    const alreadyBooked = await this.surveyRepository.hasApprovedSurveyOnDate(
      payload.villaId,
      surveyDate
    );
    if (alreadyBooked) {
      throw new AppError(
        "Tanggal tersebut sudah memiliki jadwal survey yang disetujui. Silakan pilih tanggal lain.",
        409
      );
    }

    const created = await this.surveyRepository.create({
      userId: payload.userId,
      villaId: payload.villaId,
      surveyDate,
      startTime: villa.checkInTime || "14:00",
      endTime: villa.checkOutTime || "12:00",
      notes: payload.notes,
    });

    if (this.notificationDispatcher) {
      const requester = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          email: true,
          profile: { select: { fullName: true } },
        },
      });

      const customerName =
        requester?.profile?.fullName?.trim() ||
        requester?.email.split("@")[0] ||
        "Calon Tamu";

      await this.notificationDispatcher.notifySurveyRequested({
        surveyId: created.id,
        ownerId: villa.ownerId,
        customerName,
        villaName: villa.name,
        surveyDate: this.formatDateID(created.surveyDate),
        startTime: created.startTime,
        endTime: created.endTime,
        notes: created.notes,
      });
    }

    return created;
  }

  async reviewSurvey(payload: ReviewSurveyRequestDTO): Promise<SurveyRequestEntity> {
    const survey = await this.surveyRepository.findById(payload.surveyId);
    if (!survey) {
      throw new AppError("Pengajuan survey tidak ditemukan.", 404);
    }
    if (survey.villaOwnerId !== payload.ownerId) {
      throw new AppError("Anda tidak memiliki akses untuk memproses survey villa ini.", 403);
    }
    if (survey.status !== "PENDING") {
      throw new AppError("Pengajuan survey ini sudah diproses sebelumnya.", 400);
    }

    if (payload.decision === "REJECTED" && !payload.rejectionReason?.trim()) {
      throw new AppError("Alasan penolakan survey wajib diisi.", 400);
    }

    const updated =
      payload.decision === "APPROVED"
        ? await this.surveyRepository.approveWithLock(
            survey.id,
            survey.villaId,
            survey.surveyDate
          )
        : await this.surveyRepository.reject(
            survey.id,
            payload.rejectionReason!.trim()
          );

    if (this.notificationDispatcher) {
      const villa = await this.villaRepository.findById(survey.villaId);
      await this.notificationDispatcher.notifySurveyReviewed({
        surveyId: updated.id,
        customerId: updated.userId,
        villaName: villa?.name || "Villa",
        surveyDate: this.formatDateID(updated.surveyDate),
        startTime: updated.startTime,
        endTime: updated.endTime,
        decision: payload.decision,
        rejectionReason: payload.rejectionReason,
      });
    }

    return updated;
  }

  async cancelSurvey(surveyId: string, userId: string): Promise<SurveyRequestEntity> {
    const survey = await this.surveyRepository.findById(surveyId);
    if (!survey) {
      throw new AppError("Pengajuan survey tidak ditemukan.", 404);
    }
    if (survey.userId !== userId) {
      throw new AppError("Anda tidak berhak membatalkan jadwal survey ini.", 403);
    }
    if (survey.status !== "PENDING" && survey.status !== "APPROVED") {
      throw new AppError("Jadwal survey tidak dapat dibatalkan pada status saat ini.", 400);
    }

    return this.surveyRepository.cancelByUser(surveyId);
  }
}
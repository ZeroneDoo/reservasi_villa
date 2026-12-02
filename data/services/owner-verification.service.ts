import {
  ReviewOwnerApplicationDTO,
  SubmitOwnerApplicationDTO,
} from "@/data/dto/owner-verification.dto";
import { IOwnerVerificationRepository } from "@/data/interfaces/repositories/owner-verification-repository.interface";
import { OwnerApplicationEntity } from "@/data/models/owner-verification.model";
import { AppError } from "@/lib/errors/app-error";

export class OwnerVerificationService {
  constructor(private readonly repository: IOwnerVerificationRepository) {}

  async getMyLatestApplication(
    userId: string
  ): Promise<OwnerApplicationEntity | null> {
    return this.repository.findLatestByUserId(userId);
  }

  async getPendingApplications(): Promise<OwnerApplicationEntity[]> {
    return this.repository.findAllPending();
  }

  async submitApplication(
    payload: SubmitOwnerApplicationDTO
  ): Promise<OwnerApplicationEntity> {
    const hasKtp = payload.documents.some(
      (doc) => doc.documentType === "KTP" && doc.fileUrl.trim().length > 0
    );
    const hasNpwp = payload.documents.some(
      (doc) => doc.documentType === "NPWP" && doc.fileUrl.trim().length > 0
    );

    if (!hasKtp || !hasNpwp) {
      throw new AppError(
        "Dokumen KTP dan NPWP wajib diunggah keduanya untuk verifikasi Pemilik Villa.",
        400
      );
    }

    const existing = await this.repository.findLatestByUserId(payload.userId);
    if (existing?.status === "PENDING") {
      throw new AppError(
        "Anda masih memiliki pengajuan verifikasi yang sedang diproses.",
        409
      );
    }
    if (existing?.status === "APPROVED") {
      throw new AppError("Akun Anda sudah terverifikasi sebagai Owner.", 409);
    }

    return this.repository.create(payload);
  }

  async reviewApplication(
    payload: ReviewOwnerApplicationDTO
  ): Promise<OwnerApplicationEntity> {
    const application = await this.repository.findById(payload.applicationId);
    if (!application) {
      throw new AppError("Data pengajuan tidak ditemukan.", 404);
    }
    if (application.status !== "PENDING") {
      throw new AppError("Pengajuan ini sudah diproses sebelumnya.", 400);
    }

    if (payload.decision === "APPROVED") {
      return this.repository.approveAndPromoteUser(
        application.id,
        application.userId,
        payload.adminId
      );
    }

    if (!payload.rejectionReason?.trim()) {
      throw new AppError(
        "Alasan penolakan wajib diisi jika pengajuan ditolak.",
        400
      );
    }

    return this.repository.reject(
      application.id,
      payload.adminId,
      payload.rejectionReason.trim()
    );
  }
}
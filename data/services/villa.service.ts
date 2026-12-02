import { CreateVillaDTO, VillaSearchFilterDTO } from "@/data/dto/villa.dto";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { VillaEntity } from "@/data/models/villa.model";
import { AppError } from "@/lib/errors/app-error";

export class VillaService {
  constructor(private readonly villaRepository: IVillaRepository) {}

  private generateBaseSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = this.generateBaseSlug(name);
    let candidate = base;
    let counter = 1;

    while (await this.villaRepository.slugExists(candidate)) {
      candidate = `${base}-${counter}`;
      counter++;
    }
    return candidate;
  }

  async createVilla(payload: CreateVillaDTO): Promise<VillaEntity> {
    const isVerified = await this.villaRepository.isOwnerVerified(payload.ownerId);
    if (!isVerified) {
      throw new AppError(
        "Akun Owner belum terverifikasi. Selesaikan verifikasi identitas terlebih dahulu.",
        403
      );
    }

    if (payload.photos.length === 0) {
      throw new AppError("Minimal satu foto villa wajib diunggah.", 400);
    }

    if (payload.documents.length === 0) {
      throw new AppError(
        "Minimal satu dokumen akta atau legalitas properti wajib diunggah.",
        400
      );
    }

    const slug = await this.generateUniqueSlug(payload.name);
    return this.villaRepository.create({ ...payload, slug });
  }

  async getPublishedVillas(filters?: VillaSearchFilterDTO): Promise<VillaEntity[]> {
    return this.villaRepository.findPublished(filters);
  }

  async getPublishedVillaBySlug(slug: string): Promise<VillaEntity> {
    const villa = await this.villaRepository.findBySlug(slug);
    if (!villa || villa.verificationStatus !== "APPROVED" || villa.operationalStatus !== "ACTIVE") {
      throw new AppError("Villa tidak ditemukan atau belum dipublikasikan.", 404);
    }
    return villa;
  }

  async moderateVilla(
    villaId: string,
    decision: "APPROVED" | "REJECTED",
    rejectionReason?: string
  ): Promise<VillaEntity> {
    const villa = await this.villaRepository.findById(villaId);
    if (!villa) {
      throw new AppError("Villa tidak ditemukan.", 404);
    }
    if (decision === "REJECTED" && !rejectionReason?.trim()) {
      throw new AppError("Alasan penolakan moderasi wajib diisi.", 400);
    }

    return this.villaRepository.updateModerationStatus(villaId, decision, rejectionReason?.trim());
  }
}
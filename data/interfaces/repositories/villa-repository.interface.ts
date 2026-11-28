import { CreateVillaDTO, VillaSearchFilterDTO } from "@/data/dto/villa.dto";
import { VillaEntity } from "@/data/models/villa.model";

export interface IVillaRepository {
  findById(id: string): Promise<VillaEntity | null>;
  findBySlug(slug: string): Promise<VillaEntity | null>;
  findPublished(filters?: VillaSearchFilterDTO): Promise<VillaEntity[]>;
  findByOwnerId(ownerId: string): Promise<VillaEntity[]>;
  isOwnerVerified(ownerId: string): Promise<boolean>;
  slugExists(slug: string): Promise<boolean>;
  create(data: CreateVillaDTO & { slug: string }): Promise<VillaEntity>;
  updateModerationStatus(
    villaId: string,
    status: "APPROVED" | "REJECTED",
    rejectionReason?: string
  ): Promise<VillaEntity>;
}
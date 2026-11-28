import { SubmitOwnerApplicationDTO } from "@/data/dto/owner-verification.dto";
import { OwnerApplicationEntity } from "@/data/models/owner-verification.model";

export interface IOwnerVerificationRepository {
  findById(id: string): Promise<OwnerApplicationEntity | null>;
  findLatestByUserId(userId: string): Promise<OwnerApplicationEntity | null>;
  findAllPending(): Promise<OwnerApplicationEntity[]>;
  create(data: SubmitOwnerApplicationDTO): Promise<OwnerApplicationEntity>;
  approveAndPromoteUser(applicationId: string, userId: string, adminId: string): Promise<OwnerApplicationEntity>;
  reject(applicationId: string, adminId: string, reason: string): Promise<OwnerApplicationEntity>;
}
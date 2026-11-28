import { prisma } from "@/infrastructure/database/prisma";
import { SubmitOwnerApplicationDTO } from "@/data/dto/owner-verification.dto";
import { IOwnerVerificationRepository } from "@/data/interfaces/repositories/owner-verification-repository.interface";
import { OwnerApplicationEntity } from "@/data/models/owner-verification.model";

export class PrismaOwnerVerificationRepository implements IOwnerVerificationRepository {
  async findById(id: string): Promise<OwnerApplicationEntity | null> {
    return prisma.ownerApplication.findUnique({
      where: { id },
      include: { documents: true },
    });
  }

  async findLatestByUserId(userId: string): Promise<OwnerApplicationEntity | null> {
    return prisma.ownerApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { documents: true },
    });
  }

  async findAllPending(): Promise<OwnerApplicationEntity[]> {
    return prisma.ownerApplication.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { documents: true },
    });
  }

  async create(data: SubmitOwnerApplicationDTO): Promise<OwnerApplicationEntity> {
    return prisma.ownerApplication.create({
      data: {
        userId: data.userId,
        fullName: data.fullName,
        identityNumber: data.identityNumber,
        documents: {
          create: data.documents.map((doc) => ({
            documentType: doc.documentType,
            fileUrl: doc.fileUrl,
            fileName: doc.fileName,
          })),
        },
      },
      include: { documents: true },
    });
  }

  async approveAndPromoteUser(
    applicationId: string,
    userId: string,
    adminId: string
  ): Promise<OwnerApplicationEntity> {
    const [updatedApplication] = await prisma.$transaction([
      prisma.ownerApplication.update({
        where: { id: applicationId },
        data: {
          status: "APPROVED",
          verifiedBy: adminId,
          verifiedAt: new Date(),
          rejectionReason: null,
        },
        include: { documents: true },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { role: "OWNER" },
      }),
    ]);

    return updatedApplication;
  }

  async reject(applicationId: string, adminId: string, reason: string): Promise<OwnerApplicationEntity> {
    return prisma.ownerApplication.update({
      where: { id: applicationId },
      data: {
        status: "REJECTED",
        verifiedBy: adminId,
        verifiedAt: new Date(),
        rejectionReason: reason,
      },
      include: { documents: true },
    });
  }
}
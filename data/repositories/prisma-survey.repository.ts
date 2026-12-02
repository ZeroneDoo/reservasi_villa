
import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { ISurveyRepository } from "@/data/interfaces/repositories/survey-repository.interface";
import { SurveyRequestEntity } from "@/data/models/survey.model";
import { AppError } from "@/lib/errors/app-error";

type SurveyWithVillaSummary = Prisma.SurveyRequestGetPayload<{
  include: {
    villa: {
      select: {
        id: true;
        name: true;
        slug: true;
        address: true;
        photos: {
          select: { photoUrl: true };
        };
      };
    };
  };
}>;

export class PrismaSurveyRepository implements ISurveyRepository {
  async findById(
    id: string
  ): Promise<(SurveyRequestEntity & { villaOwnerId: string }) | null> {
    const record = await prisma.surveyRequest.findUnique({
      where: { id },
      include: { villa: { select: { ownerId: true } } },
    });

    if (!record) return null;

    const { villa, ...survey } = record;
    return {
      ...survey,
      villaOwnerId: villa.ownerId,
    };
  }

  async findByUserId(userId: string): Promise<SurveyRequestEntity[]> {
    const records = await prisma.surveyRequest.findMany({
      where: { userId },
      include: {
        villa: {
          select: {
            id: true,
            name: true,
            slug: true,
            address: true,
            photos: {
              orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }],
              take: 1,
              select: { photoUrl: true },
            },
          },
        },
      },
      orderBy: { surveyDate: "desc" },
    });

    return records.map((record: SurveyWithVillaSummary) => {
      const { villa, ...survey } = record;
      return {
        ...survey,
        villa: {
          id: villa.id,
          name: villa.name,
          slug: villa.slug,
          address: villa.address,
          imageUrl: villa.photos[0]?.photoUrl ?? null,
        },
      };
    });
  }

  async findByVillaId(villaId: string): Promise<SurveyRequestEntity[]> {
    return prisma.surveyRequest.findMany({
      where: { villaId },
      orderBy: [{ surveyDate: "asc" }, { startTime: "asc" }],
    });
  }

  async hasApprovedSurveyOnDate(
    villaId: string,
    surveyDate: Date
  ): Promise<boolean> {
    const count = await prisma.surveyRequest.count({
      where: {
        villaId,
        surveyDate,
        status: "APPROVED",
      },
    });
    return count > 0;
  }

  async create(data: {
    userId: string;
    villaId: string;
    surveyDate: Date;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<SurveyRequestEntity> {
    return prisma.surveyRequest.create({
      data: {
        userId: data.userId,
        villaId: data.villaId,
        surveyDate: data.surveyDate,
        startTime: data.startTime,
        endTime: data.endTime,
        notes: data.notes,
      },
    });
  }

  async approveWithLock(
    surveyId: string,
    villaId: string,
    surveyDate: Date
  ): Promise<SurveyRequestEntity> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.$queryRaw`SELECT id_villa FROM villa WHERE id_villa = ${villaId} FOR UPDATE`;

      const conflict = await tx.surveyRequest.findFirst({
        where: {
          villaId,
          surveyDate,
          status: "APPROVED",
          id: { not: surveyId },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new AppError(
          "Sudah ada jadwal survey yang disetujui untuk villa ini pada tanggal tersebut.",
          409,
          "SURVEY_DATE_CONFLICT"
        );
      }

      return tx.surveyRequest.update({
        where: { id: surveyId },
        data: {
          status: "APPROVED",
          rejectionReason: null,
        },
      });
    });
  }

  async reject(surveyId: string, reason: string): Promise<SurveyRequestEntity> {
    return prisma.surveyRequest.update({
      where: { id: surveyId },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
      },
    });
  }

  async cancelByUser(surveyId: string): Promise<SurveyRequestEntity> {
    return prisma.surveyRequest.update({
      where: { id: surveyId },
      data: { status: "CANCELLED" },
    });
  }
}
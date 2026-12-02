import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { CreateVillaDTO, VillaSearchFilterDTO } from "@/data/dto/villa.dto";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { VillaEntity } from "@/data/models/villa.model";

const villaInclude = {
  photos: true,
  documents: { orderBy: { createdAt: "asc" as const } },
  facilities: { include: { facility: true } },
  owner: {
    select: {
      id: true,
      email: true,
      profile: {
        select: {
          fullName: true,
          avatar: true,
        },
      },
    },
  },
} satisfies Prisma.VillaInclude;

type VillaWithRelations = Prisma.VillaGetPayload<{
  include: typeof villaInclude;
}>;

// type VillaPhotoRecord = VillaWithRelations["photos"][number];
// type VillaFacilityRecord = VillaWithRelations["facilities"][number];

export class PrismaVillaRepository implements IVillaRepository {
  private mapToEntity(record: VillaWithRelations): VillaEntity {
    return {
      id: record.id,
      ownerId: record.ownerId,
      owner: record.owner
        ? {
            id: record.owner.id,
            fullName:
              record.owner.profile?.fullName ??
              record.owner.email.split("@")[0],
            avatar: record.owner.profile?.avatar ?? null,
          }
        : undefined,
      slug: record.slug,
      name: record.name,
      description: record.description,
      address: record.address,
      pricePerNight: Number(record.pricePerNight),
      guestCapacity: record.guestCapacity,
      bedroomCount: record.bedroomCount,
      bathroomCount: record.bathroomCount,
      latitude: record.latitude !== null ? Number(record.latitude) : null,
      longitude: record.longitude !== null ? Number(record.longitude) : null,
      checkInTime: record.checkInTime,
      checkOutTime: record.checkOutTime,
      cancellationDeadlineDays: record.cancellationDeadlineDays,
      verificationStatus: record.verificationStatus,
      rejectionReason: record.rejectionReason,
      operationalStatus: record.operationalStatus,
      photos: [...record.photos]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((p) => ({
          id: p.id,
          photoUrl: p.photoUrl,
          caption: p.caption,
          isThumbnail: p.isThumbnail,
          sortOrder: p.sortOrder,
        })),
      documents: record.documents.map((doc) => ({
        id: doc.id,
        documentType: doc.documentType,
        documentNumber: doc.documentNumber,
        fileUrl: doc.fileUrl,
        fileName: doc.fileName,
        createdAt: doc.createdAt,
      })),
      facilities: record.facilities.map((vf) => ({
        facilityId: vf.facilityId,
        name: vf.facility.name,
        icon: vf.facility.icon,
        notes: vf.notes,
      })),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async findById(id: string): Promise<VillaEntity | null> {
    const record = await prisma.villa.findUnique({
      where: { id },
      include: villaInclude,
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findBySlug(slug: string): Promise<VillaEntity | null> {
    const record = await prisma.villa.findUnique({
      where: { slug },
      include: villaInclude,
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findPublished(filters?: VillaSearchFilterDTO): Promise<VillaEntity[]> {
    const records = await prisma.villa.findMany({
      where: {
        verificationStatus: "APPROVED",
        operationalStatus: "ACTIVE",
        ...(filters?.query && {
          OR: [
            { name: { contains: filters.query } },
            { address: { contains: filters.query } },
          ],
        }),
        ...(filters?.minPrice !== undefined || filters?.maxPrice !== undefined
          ? {
              pricePerNight: {
                ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
                ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
              },
            }
          : {}),
        ...(filters?.minGuests !== undefined && {
          guestCapacity: { gte: filters.minGuests },
        }),
        ...(filters?.facilityIds &&
          filters.facilityIds.length > 0 && {
            AND: filters.facilityIds.map((facilityId) => ({
              facilities: { some: { facilityId } },
            })),
          }),
      },
      include: villaInclude,
      orderBy: { createdAt: "desc" },
    });

    const villaIds = records.map((r) => r.id);
    const reviews =
      villaIds.length > 0
        ? await prisma.review.findMany({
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
          })
        : [];

    const statsByVilla: Record<string, { sum: number; count: number }> = {};
    for (const rev of reviews) {
      const vId = rev.reservation.villaId;
      if (!statsByVilla[vId]) {
        statsByVilla[vId] = { sum: 0, count: 0 };
      }
      statsByVilla[vId].sum += rev.rating;
      statsByVilla[vId].count += 1;
    }

    return records.map((r) => {
      const entity = this.mapToEntity(r);
      const stat = statsByVilla[r.id];
      return {
        ...entity,
        averageRating: stat
          ? Math.round((stat.sum / stat.count) * 10) / 10
          : null,
        reviewCount: stat ? stat.count : 0,
      };
    });
  }

  async findByOwnerId(ownerId: string): Promise<VillaEntity[]> {
    const records = await prisma.villa.findMany({
      where: { ownerId },
      include: villaInclude,
      orderBy: { createdAt: "desc" },
    });
    return records.map((r) => this.mapToEntity(r));
  }

  async isOwnerVerified(ownerId: string): Promise<boolean> {
    const approvedApp = await prisma.ownerApplication.findFirst({
      where: { userId: ownerId, status: "APPROVED" },
      select: { id: true },
    });
    return Boolean(approvedApp);
  }

  async slugExists(slug: string): Promise<boolean> {
    const count = await prisma.villa.count({ where: { slug } });
    return count > 0;
  }

  async create(data: CreateVillaDTO & { slug: string }): Promise<VillaEntity> {
    const record = await prisma.villa.create({
      data: {
        ownerId: data.ownerId,
        slug: data.slug,
        name: data.name,
        description: data.description,
        address: data.address,
        pricePerNight: data.pricePerNight,
        guestCapacity: data.guestCapacity,
        bedroomCount: data.bedroomCount,
        bathroomCount: data.bathroomCount,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        checkInTime: data.checkInTime ?? "14:00",
        checkOutTime: data.checkOutTime ?? "12:00",
        cancellationDeadlineDays: data.cancellationDeadlineDays,
        photos: {
          create: data.photos.map((photo, index) => ({
            photoUrl: photo.photoUrl,
            caption: photo.caption ?? null,
            isThumbnail: photo.isThumbnail,
            sortOrder: photo.sortOrder ?? index,
          })),
        },
        documents: {
          create: data.documents.map((doc) => ({
            documentType: doc.documentType,
            documentNumber: doc.documentNumber?.trim() || null,
            fileUrl: doc.fileUrl,
            fileName: doc.fileName,
          })),
        },
        facilities: {
          create: data.facilities.map((f) => ({
            facilityId: f.facilityId,
            notes: f.notes ?? null,
          })),
        },
      },
      include: villaInclude,
    });

    return this.mapToEntity(record);
  }

  async updateModerationStatus(
    villaId: string,
    status: "APPROVED" | "REJECTED",
    rejectionReason?: string
  ): Promise<VillaEntity> {
    const record = await prisma.villa.update({
      where: { id: villaId },
      data: {
        verificationStatus: status,
        rejectionReason: status === "REJECTED" ? rejectionReason ?? null : null,
      },
      include: villaInclude,
    });
    return this.mapToEntity(record);
  }
}
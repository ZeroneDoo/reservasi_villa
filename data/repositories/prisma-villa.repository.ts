import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { CreateVillaDTO, VillaSearchFilterDTO } from "@/data/dto/villa.dto";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { VillaEntity } from "@/data/models/villa.model";

type VillaWithRelations = Prisma.VillaGetPayload<{
  include: {
    photos: true;
    facilities: { include: { facility: true } };
  };
}>;

type VillaPhotoRecord = VillaWithRelations["photos"][number];
type VillaFacilityRecord = VillaWithRelations["facilities"][number];

export class PrismaVillaRepository implements IVillaRepository {
  private mapToEntity(record: VillaWithRelations): VillaEntity {
    return {
      id: record.id,
      ownerId: record.ownerId,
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
      cancellationDeadlineDays: record.cancellationDeadlineDays,
      verificationStatus: record.verificationStatus,
      rejectionReason: record.rejectionReason,
      operationalStatus: record.operationalStatus,
      photos: [...record.photos]
        .sort((a: VillaPhotoRecord, b: VillaPhotoRecord) => a.sortOrder - b.sortOrder)
        .map((p: VillaPhotoRecord) => ({
          id: p.id,
          photoUrl: p.photoUrl,
          caption: p.caption,
          isThumbnail: p.isThumbnail,
          sortOrder: p.sortOrder,
        })),
      facilities: record.facilities.map((vf: VillaFacilityRecord) => ({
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
      include: { photos: true, facilities: { include: { facility: true } } },
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findBySlug(slug: string): Promise<VillaEntity | null> {
    const record = await prisma.villa.findUnique({
      where: { slug },
      include: { photos: true, facilities: { include: { facility: true } } },
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findPublished(filters?: VillaSearchFilterDTO): Promise<VillaEntity[]> {
    const records: VillaWithRelations[] = await prisma.villa.findMany({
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
      include: { photos: true, facilities: { include: { facility: true } } },
      orderBy: { createdAt: "desc" },
    });

    return records.map((r: VillaWithRelations) => this.mapToEntity(r));
  }

  async findByOwnerId(ownerId: string): Promise<VillaEntity[]> {
    const records: VillaWithRelations[] = await prisma.villa.findMany({
      where: { ownerId },
      include: { photos: true, facilities: { include: { facility: true } } },
      orderBy: { createdAt: "desc" },
    });

    return records.map((r: VillaWithRelations) => this.mapToEntity(r));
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
        latitude: data.latitude,
        longitude: data.longitude,
        cancellationDeadlineDays: data.cancellationDeadlineDays,
        photos: {
          create: data.photos,
        },
        facilities: {
          create: data.facilities.map((f) => ({
            facilityId: f.facilityId,
            notes: f.notes,
          })),
        },
      },
      include: { photos: true, facilities: { include: { facility: true } } },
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
      include: { photos: true, facilities: { include: { facility: true } } },
    });
    return this.mapToEntity(record);
  }
}
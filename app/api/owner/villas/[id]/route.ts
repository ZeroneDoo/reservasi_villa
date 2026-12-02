import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import {
  toggleVillaOperationalSchema,
  updateOwnerVillaSchema,
} from "@/lib/validation/owner.schema";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.villa.findUnique({
      where: { id },
      select: { id: true, ownerId: true, verificationStatus: true },
    });

    if (!existing) {
      throw new AppError("Data villa tidak ditemukan.", 404);
    }
    if (existing.ownerId !== owner.id) {
      throw new AppError("Anda tidak memiliki akses ke properti ini.", 403);
    }

    // Jika hanya mengubah status operasional (ACTIVE / INACTIVE)
    if (
      Object.keys(body).length === 1 &&
      typeof body.operationalStatus === "string"
    ) {
      if (existing.verificationStatus !== "APPROVED") {
        throw new AppError(
          "Status aktif/nonaktif hanya dapat diubah setelah villa disetujui Admin.",
          400
        );
      }

      const { operationalStatus } = toggleVillaOperationalSchema.parse(body);
      const updated = await prisma.villa.update({
        where: { id },
        data: { operationalStatus },
      });
      return NextResponse.json({ data: updated });
    }

    const validated = updateOwnerVillaSchema.parse(body);
    const hasThumbnail = validated.photos.some((p) => p.isThumbnail);
    const normalizedPhotos = validated.photos.map((p, index) => ({
      photoUrl: p.photoUrl,
      caption: p.caption ?? null,
      isThumbnail: hasThumbnail ? p.isThumbnail : index === 0,
      sortOrder: index,
    }));

    const updated = await prisma.$transaction(async (tx) => {
      await tx.villaPhoto.deleteMany({ where: { villaId: id } });
      await tx.villaFacility.deleteMany({ where: { villaId: id } });

      return tx.villa.update({
        where: { id },
        data: {
          name: validated.name,
          description: validated.description,
          address: validated.address,
          pricePerNight: validated.pricePerNight,
          guestCapacity: validated.guestCapacity,
          bedroomCount: validated.bedroomCount,
          bathroomCount: validated.bathroomCount,
          latitude: validated.latitude ?? null,
          longitude: validated.longitude ?? null,
          checkInTime: validated.checkInTime,
          checkOutTime: validated.checkOutTime,
          cancellationDeadlineDays: validated.cancellationDeadlineDays,
          ...(validated.operationalStatus && {
            operationalStatus: validated.operationalStatus,
          }),
          // Jika sebelumnya REJECTED, kembalikan ke PENDING untuk moderasi ulang Admin
          ...(existing.verificationStatus === "REJECTED" && {
            verificationStatus: "PENDING",
            rejectionReason: null,
          }),
          photos: {
            create: normalizedPhotos,
          },
          documents: {
            create: validated.documents.map((doc) => ({
              documentType: doc.documentType,
              documentNumber: doc.documentNumber?.trim() || null,
              fileUrl: doc.fileUrl,
              fileName: doc.fileName,
            })),
          },
          facilities: {
            create: validated.facilities.map((f) => ({
              facilityId: f.facilityId,
              notes: f.notes ?? null,
            })),
          },
        },
        include: {
          photos: { orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }] },
          documents: { orderBy: { createdAt: "asc" } },
          facilities: { include: { facility: true } },
        },
      });
    });

    return NextResponse.json({
      data: {
        ...updated,
        pricePerNight: Number(updated.pricePerNight),
        latitude: updated.latitude !== null ? Number(updated.latitude) : null,
        longitude:
          updated.longitude !== null ? Number(updated.longitude) : null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const owner = await requireAuth(["OWNER"]);

    const records = await prisma.villa.findMany({
      where: { ownerId: owner.id },
      include: {
        photos: { orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }] },
        documents: { orderBy: { createdAt: "asc" } },
        facilities: { include: { facility: true } },
        _count: {
          select: {
            reservations: true,
            surveyRequests: true,
            blockedDates: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = records.map((v) => ({
      id: v.id,
      ownerId: v.ownerId,
      slug: v.slug,
      name: v.name,
      description: v.description,
      address: v.address,
      pricePerNight: Number(v.pricePerNight),
      guestCapacity: v.guestCapacity,
      bedroomCount: v.bedroomCount,
      bathroomCount: v.bathroomCount,
      latitude: v.latitude !== null ? Number(v.latitude) : null,
      longitude: v.longitude !== null ? Number(v.longitude) : null,
      checkInTime: v.checkInTime,
      checkOutTime: v.checkOutTime,
      cancellationDeadlineDays: v.cancellationDeadlineDays,
      verificationStatus: v.verificationStatus,
      rejectionReason: v.rejectionReason,
      operationalStatus: v.operationalStatus,
      photos: v.photos,
      documents: v.documents,
      facilities: v.facilities.map((vf) => ({
        facilityId: vf.facilityId,
        name: vf.facility.name,
        icon: vf.facility.icon,
        notes: vf.notes,
      })),
      counts: v._count,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}
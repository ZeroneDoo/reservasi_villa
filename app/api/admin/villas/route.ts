import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const villas = await prisma.villa.findMany({
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            profile: { select: { fullName: true, phoneNumber: true } },
          },
        },
        photos: {
          orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }],
        },
        documents: {
          orderBy: { createdAt: "asc" },
        },
        facilities: {
          include: { facility: true },
        },
        _count: {
          select: {
            reservations: true,
            surveyRequests: true,
          },
        },
      },
      orderBy: [{ verificationStatus: "asc" }, { createdAt: "desc" }],
    });

    const formatted = villas.map((v) => ({
      id: v.id,
      slug: v.slug,
      name: v.name,
      address: v.address,
      pricePerNight: Number(v.pricePerNight),
      guestCapacity: v.guestCapacity,
      bedroomCount: v.bedroomCount,
      bathroomCount: v.bathroomCount,
      verificationStatus: v.verificationStatus,
      rejectionReason: v.rejectionReason,
      operationalStatus: v.operationalStatus,
      createdAt: v.createdAt,
      owner: v.owner,
      photos: v.photos,
      documents: v.documents,
      facilitiesCount: v.facilities.length,
      counts: v._count,
    }));

    return NextResponse.json({ data: formatted });
  } catch (error) {
    return handleApiError(error);
  }
}
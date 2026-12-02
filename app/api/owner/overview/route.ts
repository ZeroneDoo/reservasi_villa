import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const user = await requireAuth(["OWNER", "CUSTOMER"]);

    const [latestApplication, villas, surveys, reservations] =
      await Promise.all([
        prisma.ownerApplication.findFirst({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          include: { documents: true },
        }),
        prisma.villa.findMany({
          where: { ownerId: user.id },
          include: {
            photos: {
              orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }],
              take: 1,
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.surveyRequest.findMany({
          where: { villa: { ownerId: user.id } },
          include: {
            villa: { select: { id: true, name: true, slug: true } },
            customer: {
              select: {
                id: true,
                email: true,
                profile: { select: { fullName: true, phoneNumber: true } },
              },
            },
          },
          orderBy: [{ status: "asc" }, { surveyDate: "asc" }],
          take: 10,
        }),
        prisma.reservation.findMany({
          where: { villa: { ownerId: user.id } },
          include: {
            villa: { select: { id: true, name: true, slug: true } },
            customer: {
              select: {
                id: true,
                email: true,
                profile: { select: { fullName: true, phoneNumber: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    const pendingSurveysCount = surveys.filter(
      (s) => s.status === "PENDING"
    ).length;

    const activeReservationsCount = reservations.filter((r) =>
      ["CONFIRMED", "CHECKED_IN"].includes(r.status)
    ).length;

    const totalConfirmedRevenue = reservations
      .filter((r) => ["CONFIRMED", "CHECKED_IN", "COMPLETED"].includes(r.status))
      .reduce((sum, r) => sum + Number(r.totalPrice), 0);

    return NextResponse.json({
      data: {
        role: user.role,
        verification: latestApplication
          ? {
              id: latestApplication.id,
              status: latestApplication.status,
              fullName: latestApplication.fullName,
              identityNumber: latestApplication.identityNumber,
              rejectionReason: latestApplication.rejectionReason,
              createdAt: latestApplication.createdAt,
              documentsCount: latestApplication.documents.length,
            }
          : null,
        summary: {
          totalVillas: villas.length,
          approvedVillas: villas.filter((v) => v.verificationStatus === "APPROVED")
            .length,
          pendingSurveysCount,
          activeReservationsCount,
          totalConfirmedRevenue,
        },
        recentSurveys: surveys.slice(0, 5),
        recentReservations: reservations.slice(0, 5).map((r) => ({
          ...r,
          pricePerNightSnapshot: Number(r.pricePerNightSnapshot),
          subtotal: Number(r.subtotal),
          totalDiscount: Number(r.totalDiscount),
          totalPrice: Number(r.totalPrice),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
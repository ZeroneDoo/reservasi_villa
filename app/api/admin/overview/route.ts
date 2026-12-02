import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const [
      totalUsers,
      totalOwners,
      pendingApplicationsCount,
      pendingVillasCount,
      approvedVillasCount,
      reservations,
      recentApplications,
      recentVillas,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "OWNER" } }),
      prisma.ownerApplication.count({ where: { status: "PENDING" } }),
      prisma.villa.count({ where: { verificationStatus: "PENDING" } }),
      prisma.villa.count({ where: { verificationStatus: "APPROVED" } }),
      prisma.reservation.findMany({
        include: {
          villa: { select: { id: true, name: true, slug: true } },
          customer: {
            select: {
              id: true,
              email: true,
              profile: { select: { fullName: true } },
            },
          },
          payments: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.ownerApplication.findMany({
        where: { status: "PENDING" },
        include: {
          applicant: { select: { id: true, email: true } },
          documents: true,
        },
        orderBy: { createdAt: "asc" },
        take: 5,
      }),
      prisma.villa.findMany({
        where: { verificationStatus: "PENDING" },
        include: {
          owner: {
            select: {
              id: true,
              email: true,
              profile: { select: { fullName: true } },
            },
          },
          photos: {
            orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }],
            take: 1,
          },
        },
        orderBy: { createdAt: "asc" },
        take: 5,
      }),
    ]);

    const paidReservations = reservations.filter((r) =>
      ["CONFIRMED", "CHECKED_IN", "COMPLETED"].includes(r.status)
    );

    const grossTransactionVolume = paidReservations.reduce(
      (sum, r) => sum + Number(r.totalPrice),
      0
    );

    return NextResponse.json({
      data: {
        summary: {
          totalUsers,
          totalOwners,
          pendingApplicationsCount,
          pendingVillasCount,
          approvedVillasCount,
          paidReservationsCount: paidReservations.length,
          grossTransactionVolume,
        },
        recentApplications,
        recentVillas: recentVillas.map((v) => ({
          ...v,
          pricePerNight: Number(v.pricePerNight),
        })),
        recentReservations: reservations.map((r) => ({
          ...r,
          pricePerNightSnapshot: Number(r.pricePerNightSnapshot),
          subtotal: Number(r.subtotal),
          totalDiscount: Number(r.totalDiscount),
          totalPrice: Number(r.totalPrice),
          payments: r.payments.map((p) => ({
            ...p,
            amount: Number(p.amount),
          })),
        })),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
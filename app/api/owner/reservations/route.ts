import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const owner = await requireAuth(["OWNER"]);

    const records = await prisma.reservation.findMany({
      where: { villa: { ownerId: owner.id } },
      include: {
        villa: {
          select: {
            id: true,
            name: true,
            slug: true,
            address: true,
            checkInTime: true,
            checkOutTime: true,
            photos: {
              orderBy: [{ isThumbnail: "desc" }, { sortOrder: "asc" }],
              take: 1,
              select: {
                photoUrl: true,
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                fullName: true,
                phoneNumber: true,
                avatar: true,
              },
            },
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const data = records.map((r) => ({
      ...r,
      pricePerNightSnapshot: Number(r.pricePerNightSnapshot),
      subtotal: Number(r.subtotal),
      totalDiscount: Number(r.totalDiscount),
      totalPrice: Number(r.totalPrice),
      refundAmount: r.refundAmount !== null ? Number(r.refundAmount) : null,
      payments: r.payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      })),
    }));

    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error);
  }
}
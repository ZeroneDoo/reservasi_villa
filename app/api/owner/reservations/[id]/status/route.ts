// src/app/api/owner/reservations/[id]/status/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { updateOwnerReservationStatusSchema } from "@/lib/validation/owner.schema";
import { notificationDispatcher } from "@/data/container";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;
    const body = await req.json();
    const { status: nextStatus } =
      updateOwnerReservationStatusSchema.parse(body);

    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: { villa: { select: { ownerId: true } } },
    });

    if (!reservation) {
      throw new AppError("Data reservasi tidak ditemukan.", 404);
    }
    if (reservation.villa.ownerId !== owner.id) {
      throw new AppError("Anda tidak memiliki akses ke reservasi ini.", 403);
    }

    if (nextStatus === "CHECKED_IN" && reservation.status !== "CONFIRMED") {
      throw new AppError(
        "Hanya reservasi berstatus Terkonfirmasi yang dapat ditandai Check-in.",
        400
      );
    }

    if (nextStatus === "COMPLETED" && reservation.status !== "CHECKED_IN") {
      throw new AppError(
        "Hanya tamu yang sudah Check-in yang dapat ditandai Selesai.",
        400
      );
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: { status: nextStatus },
      include: {
        villa: {
          select: { name: true },
        },
        customer: {
          select: {
            email: true,
            profile: {
              select: { fullName: true },
            },
          },
        },
      },
    });

    await notificationDispatcher.notifyReservationStatusUpdated({
      reservationId: updated.id,
      bookingCode: updated.bookingCode,
      customerId: updated.userId,
      customerName:
        updated.customer.profile?.fullName || updated.customer.email,
      villaName: updated.villa.name,
      status: nextStatus,
    });

    return NextResponse.json({
      data: {
        ...updated,
        pricePerNightSnapshot: Number(updated.pricePerNightSnapshot),
        subtotal: Number(updated.subtotal),
        totalDiscount: Number(updated.totalDiscount),
        totalPrice: Number(updated.totalPrice),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
// src/app/api/owner/villas/[id]/blocked-dates/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { createBlockedDateSchema } from "@/lib/validation/owner.schema";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id: villaId } = await params;

    const villa = await prisma.villa.findUnique({
      where: { id: villaId },
      select: { ownerId: true },
    });

    if (!villa) {
      throw new AppError("Villa tidak ditemukan.", 404);
    }
    if (villa.ownerId !== owner.id) {
      throw new AppError("Anda tidak memiliki akses ke villa ini.", 403);
    }

    const blockedDates = await prisma.villaBlockedDate.findMany({
      where: { villaId },
      orderBy: { startDate: "asc" },
    });

    return NextResponse.json({ data: blockedDates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id: villaId } = await params;
    const body = await req.json();
    const validated = createBlockedDateSchema.parse(body);

    const startDate = new Date(`${validated.startDate}T00:00:00.000Z`);
    const endDate = new Date(`${validated.endDate}T00:00:00.000Z`);

    const created = await prisma.$transaction(async (tx) => {
      const villa = await tx.villa.findUnique({
        where: { id: villaId },
        select: { id: true, ownerId: true },
      });

      if (!villa) {
        throw new AppError("Villa tidak ditemukan.", 404);
      }
      if (villa.ownerId !== owner.id) {
        throw new AppError("Anda tidak memiliki akses ke villa ini.", 403);
      }

      // Pastikan tidak bentrok dengan reservasi tamu yang aktif
      const overlappingReservation = await tx.reservation.findFirst({
        where: {
          villaId,
          status: { in: ["PENDING_PAYMENT", "CONFIRMED", "CHECKED_IN"] },
          checkInDate: { lte: endDate },
          checkOutDate: { gte: startDate },
        },
        select: { bookingCode: true },
      });

      if (overlappingReservation) {
        throw new AppError(
          `Rentang tanggal bentrok dengan reservasi aktif (${overlappingReservation.bookingCode}).`,
          409,
          "RESERVATION_DATE_CONFLICT"
        );
      }

      return tx.villaBlockedDate.create({
        data: {
          villaId,
          startDate,
          endDate,
          reason: validated.reason?.trim() || null,
        },
      });
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
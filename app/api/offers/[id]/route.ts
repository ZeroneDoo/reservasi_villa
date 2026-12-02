import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const { id } = await params;

    const offer = await prisma.priceOffer.findUnique({
      where: { id },
      include: {
        conversation: {
          select: {
            customerId: true,
            villaId: true,
          },
        },
        reservation: {
          select: { id: true },
        },
      },
    });

    if (!offer) {
      throw new AppError("Penawaran harga tidak ditemukan.", 404);
    }

    if (offer.conversation.customerId !== customer.id) {
      throw new AppError("Anda tidak memiliki akses ke penawaran ini.", 403);
    }

    return NextResponse.json({
      data: {
        id: offer.id,
        conversationId: offer.conversationId,
        villaId: offer.conversation.villaId,
        offeredPrice: Number(offer.offeredPrice),
        notes: offer.notes,
        status: offer.status,
        expiresAt: offer.expiresAt,
        isUsed: Boolean(offer.reservation),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
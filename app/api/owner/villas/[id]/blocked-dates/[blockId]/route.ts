// src/app/api/owner/villas/[id]/blocked-dates/[blockId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/infrastructure/database/prisma";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; blockId: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id: villaId, blockId } = await params;

    const record = await prisma.villaBlockedDate.findUnique({
      where: { id: blockId },
      include: { villa: { select: { ownerId: true } } },
    });

    if (!record || record.villaId !== villaId) {
      throw new AppError("Data blokir tanggal tidak ditemukan.", 404);
    }
    if (record.villa.ownerId !== owner.id) {
      throw new AppError("Anda tidak memiliki akses ke jadwal ini.", 403);
    }

    await prisma.villaBlockedDate.delete({ where: { id: blockId } });

    return NextResponse.json({ data: { id: blockId } });
  } catch (error) {
    return handleApiError(error);
  }
}
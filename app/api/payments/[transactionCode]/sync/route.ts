import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reservationService } from "@/data/container";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ transactionCode: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const { transactionCode } = await params;

    const updatedReservation = await reservationService.syncMidtransStatus(
      transactionCode,
      user.id
    );

    return NextResponse.json({ data: updatedReservation });
  } catch (error) {
    return handleApiError(error);
  }
}
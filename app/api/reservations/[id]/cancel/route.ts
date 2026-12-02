import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reservationService } from "@/data/container";
import { cancelPaymentSchema } from "@/lib/validation/reservation.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const { id } = await params;

    const rawBody = await req.json().catch(() => ({}));
    const parsed = cancelPaymentSchema.parse(rawBody);

    const updatedReservation = await reservationService.cancelPendingPayment(
      id,
      user.id,
      parsed.reason
    );

    return NextResponse.json({ data: updatedReservation });
  } catch (error) {
    return handleApiError(error);
  }
}
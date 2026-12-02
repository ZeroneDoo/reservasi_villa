import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reservationService } from "@/data/container";
import { changePaymentMethodSchema } from "@/lib/validation/reservation.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const { id } = await params;
    const body = await req.json();
    const validated = changePaymentMethodSchema.parse(body);

    const updated = await reservationService.changePaymentMethod({
      reservationId: id,
      requesterId: customer.id,
      newPaymentMethod: validated.paymentMethod,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
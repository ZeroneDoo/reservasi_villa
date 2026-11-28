import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reservationService } from "@/data/container";
import { confirmPaymentSchema } from "@/lib/validation/reservation.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(req: NextRequest) {
  try {
    await requireAuth(["CUSTOMER", "ADMIN"]);
    const body = await req.json();
    const validated = confirmPaymentSchema.parse(body);

    const reservation = await reservationService.confirmPayment(validated);

    return NextResponse.json({ data: reservation });
  } catch (error) {
    return handleApiError(error);
  }
}
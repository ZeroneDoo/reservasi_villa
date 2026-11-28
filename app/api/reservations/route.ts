import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reservationService } from "@/data/container";
import { createReservationSchema } from "@/lib/validation/reservation.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET() {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);

    const reservations =
      user.role === "OWNER"
        ? await reservationService.getOwnerReservations(user.id)
        : await reservationService.getCustomerReservations(user.id);

    return NextResponse.json({ data: reservations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = createReservationSchema.parse(body);

    const reservation = await reservationService.createReservation({
      ...validated,
      userId: customer.id,
    });

    return NextResponse.json({ data: reservation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
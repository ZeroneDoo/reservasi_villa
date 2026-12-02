import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { reviewService } from "@/data/container";
import { createReviewSchema } from "@/lib/validation/review.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function POST(req: NextRequest) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = createReviewSchema.parse(body);

    const created = await reviewService.submitReview({
      userId: customer.id,
      reservationId: validated.reservationId,
      rating: validated.rating,
      comment: validated.comment,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
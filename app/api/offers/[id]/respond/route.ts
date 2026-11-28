import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatService } from "@/data/container";
import { respondPriceOfferSchema } from "@/lib/validation/chat.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const { id } = await params;
    const body = await req.json();
    const validated = respondPriceOfferSchema.parse(body);

    const updatedOffer = await chatService.respondPriceOffer({
      offerId: id,
      customerId: customer.id,
      decision: validated.decision,
    });

    return NextResponse.json({ data: updatedOffer });
  } catch (error) {
    return handleApiError(error);
  }
}
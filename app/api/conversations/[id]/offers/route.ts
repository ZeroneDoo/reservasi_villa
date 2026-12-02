import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatService } from "@/data/container";
import { createPriceOfferSchema } from "@/lib/validation/chat.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { emitConversationUpdate, emitUserConversationsUpdate } from "@/lib/realtime/chat-events";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const owner = await requireAuth(["OWNER"]);
    const { id } = await params;
    const body = await req.json();
    const validated = createPriceOfferSchema.parse(body);

    const result = await chatService.createPriceOffer({
      conversationId: id,
      ownerId: owner.id,
      offeredPrice: validated.offeredPrice,
      validHours: validated.validHours,
      notes: validated.notes,
    });

   const participantIds = await chatService.getParticipantIds(id);
    emitConversationUpdate(id);
    emitUserConversationsUpdate(participantIds, id);

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
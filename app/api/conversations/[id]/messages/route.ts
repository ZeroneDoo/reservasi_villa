import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatService } from "@/data/container";
import { sendMessageSchema } from "@/lib/validation/chat.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { emitConversationUpdate, emitUserConversationsUpdate } from "@/lib/realtime/chat-events";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);
    const { id } = await params;
    const messages = await chatService.getConversationMessages(id, user.id);

    return NextResponse.json({ data: messages });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);
    const { id } = await params;
    const body = await req.json();
    const validated = sendMessageSchema.parse(body);

    const message = await chatService.sendMessage({
      conversationId: id,
      senderId: user.id,
      content: validated.content,
    });

    const participantIds = await chatService.getParticipantIds(id);

    emitConversationUpdate(id);
    emitUserConversationsUpdate(participantIds, id);

    return NextResponse.json({ data: message }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatService } from "@/data/container";
import { startConversationSchema } from "@/lib/validation/chat.schema";
import { handleApiError } from "@/lib/errors/handle-api-error";
import { emitUserConversationsUpdate } from "@/lib/realtime/chat-events";

export async function GET() {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);
    const conversations = await chatService.getUserConversations(user.id);
    return NextResponse.json({ data: conversations });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const validated = startConversationSchema.parse(body);

    const conversation = await chatService.startConversation({
      customerId: customer.id,
      villaId: validated.villaId,
    });
    
    emitUserConversationsUpdate(
      [conversation.customerId, conversation.ownerId],
      conversation.id
    );

    return NextResponse.json({ data: conversation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatService } from "@/data/container";
import { chatEventBus } from "@/lib/realtime/chat-events";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);
    const { id } = await params;

    // Validasi bahwa user adalah peserta percakapan ini
    await chatService.getConversationMessages(id, user.id);

    const encoder = new TextEncoder();
    const channel = `conversation:${id}`;

    const stream = new ReadableStream({
      start(controller) {
        const sendEvent = (payload: unknown) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        };

        sendEvent({ type: "CONNECTED", conversationId: id });

        const onUpdate = (data: unknown) => {
          sendEvent({ type: "MESSAGE_UPDATED", ...((data as object) ?? {}) });
        };

        chatEventBus.on(channel, onUpdate);

        // Heartbeat setiap 25 detik agar koneksi tidak diputus proxy
        const heartbeat = setInterval(() => {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        }, 25000);

        req.signal.addEventListener("abort", () => {
          clearInterval(heartbeat);
          chatEventBus.off(channel, onUpdate);
          try {
            controller.close();
          } catch {
            // Stream sudah tertutup
          }
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no"
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
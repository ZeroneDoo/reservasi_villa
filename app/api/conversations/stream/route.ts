import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { chatEventBus } from "@/lib/realtime/chat-events";
import { handleApiError } from "@/lib/errors/handle-api-error";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(["CUSTOMER", "OWNER"]);
    const encoder = new TextEncoder();
    const channel = `user-conversations:${user.id}`;

    const stream = new ReadableStream({
      start(controller) {
        const sendEvent = (payload: unknown) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        };

        sendEvent({ type: "CONNECTED", userId: user.id });

        const onConversationsUpdate = (data: unknown) => {
          sendEvent({
            type: "CONVERSATIONS_UPDATED",
            ...((data as object) ?? {}),
          });
        };

        chatEventBus.on(channel, onConversationsUpdate);

        // Heartbeat setiap 25 detik agar koneksi tidak diputus reverse proxy
        const heartbeat = setInterval(() => {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        }, 25000);

        req.signal.addEventListener("abort", () => {
          clearInterval(heartbeat);
          chatEventBus.off(channel, onConversationsUpdate);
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
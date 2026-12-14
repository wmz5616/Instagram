import { getCurrentUserId } from "@/lib/auth";
import { realtimeBus, type RealtimeEvent } from "@/lib/realtime";

export const dynamic = "force-dynamic";

const MAX_STREAMS_PER_USER = 8;

export async function GET(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const channel = `user:${userId}`;
  if (realtimeBus.listenerCount(channel) >= MAX_STREAMS_PER_USER) {
    return new Response("Too many active connections", { status: 429 });
  }

  const encoder = new TextEncoder();
  let cleanupRef: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      let heartbeat: ReturnType<typeof setInterval> | null = null;

      const handler = (evt: RealtimeEvent) => {
        send(evt.type, evt.payload);
      };

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (heartbeat) {
          clearInterval(heartbeat);
          heartbeat = null;
        }
        realtimeBus.off(channel, handler);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      cleanupRef = cleanup;

      const send = (eventName: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          cleanup();
        }
      };

      if (req.signal.aborted) {
        cleanup();
        return;
      }

      realtimeBus.on(channel, handler);
      send("connected", { userId, ts: Date.now() });

      heartbeat = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": keep-alive\n\n"));
        } catch {
          cleanup();
        }
      }, 25000);

      req.signal.addEventListener("abort", cleanup, { once: true });
    },
    cancel() {
      cleanupRef?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

import { EventEmitter } from "events";

export interface RealtimeEvent {
  type: "message" | "notification" | "message_like" | "read_receipt";
  recipientId: string;
  payload: Record<string, unknown>;
}

const globalForRealtime = globalThis as unknown as {
  realtimeBus: EventEmitter | undefined;
};

export const realtimeBus = globalForRealtime.realtimeBus ?? new EventEmitter();
realtimeBus.setMaxListeners(200);

if (process.env.NODE_ENV !== "production") {
  globalForRealtime.realtimeBus = realtimeBus;
}

export function emitRealtimeEvent(event: RealtimeEvent) {
  realtimeBus.emit(`user:${event.recipientId}`, event);
}

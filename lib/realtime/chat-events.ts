import { EventEmitter } from "events";

const globalForChatEvents = globalThis as unknown as {
  chatEventBus: EventEmitter | undefined;
};

export const chatEventBus =
  globalForChatEvents.chatEventBus ?? new EventEmitter();

chatEventBus.setMaxListeners(100);

if (process.env.NODE_ENV !== "production") {
  globalForChatEvents.chatEventBus = chatEventBus;
}

export function emitConversationUpdate(conversationId: string) {
  chatEventBus.emit(`conversation:${conversationId}`, {
    conversationId,
    timestamp: Date.now(),
  });
}

export function emitUserConversationsUpdate(
  userIds: string[],
  conversationId: string
) {
  const uniqueUserIds = Array.from(new Set(userIds.filter(Boolean)));

  for (const userId of uniqueUserIds) {
    chatEventBus.emit(`user-conversations:${userId}`, {
      conversationId,
      timestamp: Date.now(),
    });
  }
}
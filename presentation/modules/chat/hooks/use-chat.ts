"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ConversationEntity,
  MessageEntity,
  PriceOfferEntity,
} from "@/data/models/chat.model";
import { useEffect } from "react";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message || "Permintaan gagal diproses.");
  }
  return json.data as T;
}

export function useConversationsStream(enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const eventSource = new EventSource("/api/conversations/stream");

    eventSource.onopen = () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === "CONVERSATIONS_UPDATED") {
          queryClient.invalidateQueries({ queryKey: ["conversations"] });
        }
      } catch {
        // Abaikan heartbeat (: heartbeat) atau pesan non-JSON
      }
    };

    return () => {
      eventSource.close();
    };
  }, [enabled, queryClient]);
}

export function useConversations(enabled = true) {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => fetchJson<ConversationEntity[]>("/api/conversations"),
    enabled,
    staleTime: 0,
    refetchInterval: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useUnreadMessagesCount(enabled: boolean) {
  const { data } = useConversations(enabled);
  if (!enabled || !data) return 0;

  return data.reduce((total, conv) => total + (conv.unreadCount ?? 0), 0);
}

export function useConversationMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ["conversation-messages", conversationId],
    queryFn: () =>
      fetchJson<MessageEntity[]>(`/api/conversations/${conversationId}/messages`),
    enabled: Boolean(conversationId),
    staleTime: 0,
    refetchInterval: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (villaId: string) =>
      fetchJson<ConversationEntity>("/api/conversations", {
        method: "POST",
        body: JSON.stringify({ villaId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useSendMessage(conversationId: string, currentUserId?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["conversation-messages", conversationId];

  return useMutation({
    mutationFn: (content: string) =>
      fetchJson<MessageEntity>(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }),
    onMutate: async (content: string) => {
      await queryClient.cancelQueries({ queryKey });
      const previousMessages = queryClient.getQueryData<MessageEntity[]>(queryKey);

      if (currentUserId && previousMessages) {
        const optimisticMsg: MessageEntity = {
          id: `temp-${Date.now()}`,
          conversationId,
          senderId: currentUserId,
          offerId: null,
          content,
          messageType: "TEXT",
          isRead: false,
          priceOffer: null,
          createdAt: new Date(),
        };
        queryClient.setQueryData<MessageEntity[]>(queryKey, [
          ...previousMessages,
          optimisticMsg,
        ]);
      }

      return { previousMessages };
    },
    onError: (_err, _content, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(queryKey, context.previousMessages);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useConversationStream(conversationId: string | null) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!conversationId) return;

    const eventSource = new EventSource(
      `/api/conversations/${conversationId}/stream`
    );

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === "MESSAGE_UPDATED") {
          queryClient.invalidateQueries({
            queryKey: ["conversation-messages", conversationId],
          });
          queryClient.invalidateQueries({ queryKey: ["conversations"] });
        }
      } catch {
        // Abaikan pesan non-JSON
      }
    };

    return () => {
      eventSource.close();
    };
  }, [conversationId, queryClient]);
}

export function useCreatePriceOffer(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      offeredPrice: number;
      validHours: number;
      notes?: string;
    }) =>
      fetchJson<{ offer: PriceOfferEntity; message: MessageEntity }>(
        `/api/conversations/${conversationId}/offers`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["conversation-messages", conversationId],
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useRespondPriceOffer(conversationId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["conversation-messages", conversationId];

  return useMutation({
    mutationFn: (payload: { offerId: string; decision: "ACCEPTED" | "REJECTED" }) =>
      fetchJson<PriceOfferEntity>(`/api/offers/${payload.offerId}/respond`, {
        method: "PATCH",
        body: JSON.stringify({ decision: payload.decision }),
      }),
    onMutate: async ({ offerId, decision }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousMessages = queryClient.getQueryData<MessageEntity[]>(queryKey);

      if (previousMessages) {
        queryClient.setQueryData<MessageEntity[]>(
          queryKey,
          previousMessages.map((msg) =>
            msg.priceOffer?.id === offerId
              ? {
                  ...msg,
                  priceOffer: { ...msg.priceOffer, status: decision },
                }
              : msg
          )
        );
      }

      return { previousMessages };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(queryKey, context.previousMessages);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}
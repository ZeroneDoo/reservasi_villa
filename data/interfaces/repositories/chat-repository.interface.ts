import {
  ConversationEntity,
  MessageEntity,
  PriceOfferEntity,
  PriceOfferStatus,
} from "@/data/models/chat.model";

export interface IChatRepository {
  findConversationById(id: string): Promise<ConversationEntity | null>;
  findOrCreateConversation(
    customerId: string,
    ownerId: string,
    villaId: string
  ): Promise<ConversationEntity>;
  findUserConversations(userId: string): Promise<ConversationEntity[]>;
  findMessagesByConversationId(conversationId: string): Promise<MessageEntity[]>;
  markMessagesAsRead(conversationId: string, readerId: string): Promise<void>;
  createTextMessage(conversationId: string, senderId: string, content: string): Promise<MessageEntity>;
  createPriceOfferWithMessage(data: {
    conversationId: string;
    senderId: string;
    offeredPrice: number;
    expiresAt: Date;
    notes?: string;
    messageContent: string;
  }): Promise<{ offer: PriceOfferEntity; message: MessageEntity }>;
  findPriceOfferById(
    offerId: string
  ): Promise<(PriceOfferEntity & { conversation: ConversationEntity }) | null>;
  updatePriceOfferStatus(
    offerId: string,
    status: PriceOfferStatus,
    systemNotification?: { conversationId: string; senderId: string; content: string }
  ): Promise<PriceOfferEntity>;
}
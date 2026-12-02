export type MessageType = "TEXT" | "PRICE_OFFER" | "SYSTEM_NOTIFICATION";
export type PriceOfferStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "CANCELLED";

export interface PriceOfferEntity {
  id: string;
  conversationId: string;
  senderId: string;
  offeredPrice: number;
  notes: string | null;
  status: PriceOfferStatus;
  expiresAt: Date;
  createdAt: Date;
}

export interface MessageEntity {
  id: string;
  conversationId: string;
  senderId: string;
  offerId: string | null;
  content: string;
  messageType: MessageType;
  isRead: boolean;
  priceOffer: PriceOfferEntity | null;
  createdAt: Date;
}

export interface ConversationParticipantSummary {
  id: string;
  fullName: string;
  email: string;
}

export interface ConversationVillaSummary {
  id: string;
  name: string;
  slug: string;
  pricePerNight: number;
  imageUrl: string | null;
}
export interface ConversationEntity {
  id: string;
  customerId: string;
  ownerId: string;
  villaId: string;
  createdAt: Date;
  updatedAt: Date;
  unreadCount?: number;
  villa?: {
    id: string;
    name: string;
    slug: string;
    pricePerNight: number;
    imageUrl: string | null;
  };
  customer?: {
    id: string;
    fullName: string;
    email: string;
  };
  owner?: {
    id: string;
    fullName: string;
    email: string;
  };
  lastMessage?: {
    content: string;
    messageType: MessageType;
    createdAt: Date;
  } | null;
}
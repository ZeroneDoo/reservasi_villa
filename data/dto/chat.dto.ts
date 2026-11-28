export interface StartConversationDTO {
  customerId: string;
  villaId: string;
}

export interface SendMessageDTO {
  conversationId: string;
  senderId: string;
  content: string;
}

export interface CreatePriceOfferDTO {
  conversationId: string;
  ownerId: string;
  offeredPrice: number;
  validHours: number;
  notes?: string;
}

export interface RespondPriceOfferDTO {
  offerId: string;
  customerId: string;
  decision: "ACCEPTED" | "REJECTED";
}
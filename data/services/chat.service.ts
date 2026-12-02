import {
  CreatePriceOfferDTO,
  RespondPriceOfferDTO,
  SendMessageDTO,
  StartConversationDTO,
} from "@/data/dto/chat.dto";
import { IChatRepository } from "@/data/interfaces/repositories/chat-repository.interface";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import {
  ConversationEntity,
  MessageEntity,
  PriceOfferEntity,
} from "@/data/models/chat.model";
import { AppError } from "@/lib/errors/app-error";

export class ChatService {
  constructor(
    private readonly chatRepository: IChatRepository,
    private readonly villaRepository: IVillaRepository
  ) {}

  async getUserConversations(userId: string): Promise<ConversationEntity[]> {
    return this.chatRepository.findUserConversations(userId);
  }

  async getConversationMessages(
    conversationId: string,
    userId: string
  ): Promise<MessageEntity[]> {
    const conversation = await this.chatRepository.findConversationById(conversationId);
    if (!conversation) {
      throw new AppError("Ruang percakapan tidak ditemukan.", 404);
    }
    if (conversation.customerId !== userId && conversation.ownerId !== userId) {
      throw new AppError("Anda tidak memiliki akses ke percakapan ini.", 403);
    }

    await this.chatRepository.markMessagesAsRead(conversationId, userId);

    return this.chatRepository.findMessagesByConversationId(conversationId);
  }
  
  async startConversation(payload: StartConversationDTO): Promise<ConversationEntity> {
    const villa = await this.villaRepository.findById(payload.villaId);
    if (!villa || villa.verificationStatus !== "APPROVED") {
      throw new AppError("Villa tidak ditemukan.", 404);
    }
    if (villa.ownerId === payload.customerId) {
      throw new AppError("Anda tidak dapat memulai chat dengan diri sendiri.", 400);
    }

    return this.chatRepository.findOrCreateConversation(
      payload.customerId,
      villa.ownerId,
      villa.id
    );
  }

  async sendMessage(payload: SendMessageDTO): Promise<MessageEntity> {
    const conversation = await this.chatRepository.findConversationById(payload.conversationId);
    if (!conversation) {
      throw new AppError("Ruang percakapan tidak ditemukan.", 404);
    }
    if (
      conversation.customerId !== payload.senderId &&
      conversation.ownerId !== payload.senderId
    ) {
      throw new AppError("Anda bukan anggota percakapan ini.", 403);
    }
    if (!payload.content.trim()) {
      throw new AppError("Isi pesan tidak boleh kosong.", 400);
    }

    return this.chatRepository.createTextMessage(
      payload.conversationId,
      payload.senderId,
      payload.content.trim()
    );
  }

  async createPriceOffer(
    payload: CreatePriceOfferDTO
  ): Promise<{ offer: PriceOfferEntity; message: MessageEntity }> {
    const conversation = await this.chatRepository.findConversationById(payload.conversationId);
    if (!conversation) {
      throw new AppError("Ruang percakapan tidak ditemukan.", 404);
    }
    if (conversation.ownerId !== payload.ownerId) {
      throw new AppError("Hanya Owner villa yang dapat membuat penawaran harga khusus.", 403);
    }
    if (payload.offeredPrice <= 0) {
      throw new AppError("Harga penawaran harus lebih besar dari 0.", 400);
    }
    if (payload.validHours < 1 || payload.validHours > 168) {
      throw new AppError("Masa berlaku penawaran harus antara 1 hingga 168 jam.", 400);
    }

    const expiresAt = new Date(Date.now() + payload.validHours * 60 * 60 * 1000);
    const formattedPrice = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(payload.offeredPrice);

    return this.chatRepository.createPriceOfferWithMessage({
      conversationId: payload.conversationId,
      senderId: payload.ownerId,
      offeredPrice: payload.offeredPrice,
      expiresAt,
      notes: payload.notes,
      messageContent: `Penawaran harga khusus: ${formattedPrice} / malam`,
    });
  }

  async respondPriceOffer(payload: RespondPriceOfferDTO): Promise<PriceOfferEntity> {
    const offerWithConv = await this.chatRepository.findPriceOfferById(payload.offerId);
    if (!offerWithConv) {
      throw new AppError("Penawaran harga tidak ditemukan.", 404);
    }
    if (offerWithConv.conversation.customerId !== payload.customerId) {
      throw new AppError("Anda tidak berhak merespons penawaran ini.", 403);
    }
    if (offerWithConv.status !== "PENDING") {
      throw new AppError(`Penawaran sudah berstatus ${offerWithConv.status}.`, 400);
    }

    if (new Date() > offerWithConv.expiresAt) {
      await this.chatRepository.updatePriceOfferStatus(offerWithConv.id, "EXPIRED");
      throw new AppError("Masa berlaku penawaran harga telah habis.", 400, "OFFER_EXPIRED");
    }

    const statusLabel =
      payload.decision === "ACCEPTED"
        ? "Customer menyetujui penawaran harga khusus."
        : "Customer menolak penawaran harga khusus.";

    return this.chatRepository.updatePriceOfferStatus(offerWithConv.id, payload.decision, {
      conversationId: offerWithConv.conversationId,
      senderId: payload.customerId,
      content: statusLabel,
    });
  }

  async getParticipantIds(conversationId: string): Promise<string[]> {
    const conversation = await this.chatRepository.findConversationById(conversationId);
    if (!conversation) return [];
    return [conversation.customerId, conversation.ownerId];
  }
}
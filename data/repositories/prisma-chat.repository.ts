import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { IChatRepository } from "@/data/interfaces/repositories/chat-repository.interface";
import {
  ConversationEntity,
  MessageEntity,
  PriceOfferEntity,
  PriceOfferStatus,
} from "@/data/models/chat.model";

type MessageWithOffer = Prisma.MessageGetPayload<{
  include: { priceOffer: true };
}>;

export class PrismaChatRepository implements IChatRepository {
  private mapOffer(record: Prisma.PriceOfferGetPayload<Record<string, never>>): PriceOfferEntity {
    return {
      id: record.id,
      conversationId: record.conversationId,
      senderId: record.senderId,
      offeredPrice: Number(record.offeredPrice),
      notes: record.notes,
      status: record.status,
      expiresAt: record.expiresAt,
      createdAt: record.createdAt,
    };
  }

  private mapMessage(record: MessageWithOffer): MessageEntity {
    return {
      id: record.id,
      conversationId: record.conversationId,
      senderId: record.senderId,
      offerId: record.offerId,
      content: record.content,
      messageType: record.messageType,
      isRead: record.isRead,
      priceOffer: record.priceOffer ? this.mapOffer(record.priceOffer) : null,
      createdAt: record.createdAt,
    };
  }

  async findConversationById(id: string): Promise<ConversationEntity | null> {
    return prisma.conversation.findUnique({ where: { id } });
  }

  async findOrCreateConversation(
    customerId: string,
    ownerId: string,
    villaId: string
  ): Promise<ConversationEntity> {
    return prisma.conversation.upsert({
      where: {
        customerId_ownerId_villaId: { customerId, ownerId, villaId },
      },
      update: {},
      create: { customerId, ownerId, villaId },
    });
  }

  async findUserConversations(userId: string): Promise<ConversationEntity[]> {
    return prisma.conversation.findMany({
      where: {
        OR: [{ customerId: userId }, { ownerId: userId }],
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findMessagesByConversationId(conversationId: string): Promise<MessageEntity[]> {
    const records: MessageWithOffer[] = await prisma.message.findMany({
      where: { conversationId },
      include: { priceOffer: true },
      orderBy: { createdAt: "asc" },
    });
    return records.map((r: MessageWithOffer) => this.mapMessage(r));
  }

  async createTextMessage(
    conversationId: string,
    senderId: string,
    content: string
  ): Promise<MessageEntity> {
    const record = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const msg = await tx.message.create({
        data: {
          conversationId,
          senderId,
          content,
          messageType: "TEXT",
        },
        include: { priceOffer: true },
      });

      await tx.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });

      return msg;
    });

    return this.mapMessage(record);
  }

  async createPriceOfferWithMessage(data: {
    conversationId: string;
    senderId: string;
    offeredPrice: number;
    expiresAt: Date;
    notes?: string;
    messageContent: string;
  }): Promise<{ offer: PriceOfferEntity; message: MessageEntity }> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Batalkan penawaran PENDING sebelumnya pada percakapan yang sama agar hanya ada 1 penawaran aktif
      await tx.priceOffer.updateMany({
        where: {
          conversationId: data.conversationId,
          status: "PENDING",
        },
        data: { status: "CANCELLED" },
      });

      const offerRecord = await tx.priceOffer.create({
        data: {
          conversationId: data.conversationId,
          senderId: data.senderId,
          offeredPrice: data.offeredPrice,
          notes: data.notes,
          expiresAt: data.expiresAt,
        },
      });

      const msgRecord = await tx.message.create({
        data: {
          conversationId: data.conversationId,
          senderId: data.senderId,
          offerId: offerRecord.id,
          content: data.messageContent,
          messageType: "PRICE_OFFER",
        },
        include: { priceOffer: true },
      });

      await tx.conversation.update({
        where: { id: data.conversationId },
        data: { updatedAt: new Date() },
      });

      return {
        offer: this.mapOffer(offerRecord),
        message: this.mapMessage(msgRecord),
      };
    });
  }

  async findPriceOfferById(
    offerId: string
  ): Promise<(PriceOfferEntity & { conversation: ConversationEntity }) | null> {
    const record = await prisma.priceOffer.findUnique({
      where: { id: offerId },
      include: { conversation: true },
    });

    if (!record) return null;

    return {
      ...this.mapOffer(record),
      conversation: record.conversation,
    };
  }

  async updatePriceOfferStatus(
    offerId: string,
    status: PriceOfferStatus,
    systemNotification?: { conversationId: string; senderId: string; content: string }
  ): Promise<PriceOfferEntity> {
    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const offer = await tx.priceOffer.update({
        where: { id: offerId },
        data: { status },
      });

      if (systemNotification) {
        await tx.message.create({
          data: {
            conversationId: systemNotification.conversationId,
            senderId: systemNotification.senderId,
            content: systemNotification.content,
            messageType: "SYSTEM_NOTIFICATION",
          },
        });
      }

      return offer;
    });

    return this.mapOffer(updated);
  }
}
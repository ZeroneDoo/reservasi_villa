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

const conversationSummaryInclude = {
  villa: {
    select: {
      id: true,
      name: true,
      slug: true,
      pricePerNight: true,
      photos: {
        orderBy: [{ isThumbnail: "desc" as const }, { sortOrder: "asc" as const }],
        take: 1,
        select: { photoUrl: true },
      },
    },
  },
  customer: {
    select: {
      id: true,
      email: true,
      profile: { select: { fullName: true } },
    },
  },
  owner: {
    select: {
      id: true,
      email: true,
      profile: { select: { fullName: true } },
    },
  },
  messages: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
    select: {
      content: true,
      messageType: true,
      createdAt: true,
    },
  },
} satisfies Prisma.ConversationInclude;

type ConversationWithSummary = Prisma.ConversationGetPayload<{
  include: typeof conversationSummaryInclude;
}>;

export class PrismaChatRepository implements IChatRepository {
  private mapConversation(record: ConversationWithSummary): ConversationEntity {
    return {
      id: record.id,
      customerId: record.customerId,
      ownerId: record.ownerId,
      villaId: record.villaId,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      villa: {
        id: record.villa.id,
        name: record.villa.name,
        slug: record.villa.slug,
        pricePerNight: Number(record.villa.pricePerNight),
        imageUrl: record.villa.photos[0]?.photoUrl ?? null,
      },
      customer: {
        id: record.customer.id,
        fullName: record.customer.profile?.fullName ?? record.customer.email.split("@")[0],
        email: record.customer.email,
      },
      owner: {
        id: record.owner.id,
        fullName: record.owner.profile?.fullName ?? record.owner.email.split("@")[0],
        email: record.owner.email,
      },
      lastMessage: record.messages[0] ?? null,
    };
  }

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
    const record = await prisma.conversation.findUnique({
      where: { id },
      include: conversationSummaryInclude,
    });
    return record ? this.mapConversation(record) : null;
  }

  async findOrCreateConversation(
    customerId: string,
    ownerId: string,
    villaId: string
  ): Promise<ConversationEntity> {
    const record = await prisma.conversation.upsert({
      where: {
        customerId_ownerId_villaId: { customerId, ownerId, villaId },
      },
      update: {},
      create: { customerId, ownerId, villaId },
      include: conversationSummaryInclude,
    });
    return this.mapConversation(record);
  }

  async findUserConversations(userId: string): Promise<ConversationEntity[]> {
    const records = await prisma.conversation.findMany({
      where: {
        OR: [{ customerId: userId }, { ownerId: userId }],
      },
      include: conversationSummaryInclude,
      orderBy: { updatedAt: "desc" },
    });

    if (records.length === 0) return [];

    const unreadGroups = await prisma.message.groupBy({
      by: ["conversationId"],
      where: {
        conversationId: { in: records.map((r) => r.id) },
        senderId: { not: userId },
        isRead: false,
      },
      _count: { _all: true },
    });

    const unreadMap = new Map<string, number>(
      unreadGroups.map((item) => [item.conversationId, item._count._all])
    );

    return records.map((r) => ({
      ...this.mapConversation(r),
      unreadCount: unreadMap.get(r.id) ?? 0,
    }));
  }

  async markMessagesAsRead(conversationId: string, readerId: string): Promise<void> {
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: readerId },
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async findMessagesByConversationId(conversationId: string): Promise<MessageEntity[]> {
    const records: MessageWithOffer[] = await prisma.message.findMany({
      where: { conversationId },
      include: { priceOffer: true },
      orderBy: { createdAt: "asc" },
    });
    return records.map((r) => this.mapMessage(r));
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
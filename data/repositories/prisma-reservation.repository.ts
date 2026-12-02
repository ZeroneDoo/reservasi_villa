import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import {
  CreateAtomicReservationInput,
  IReservationRepository,
  SaveMidtransChargeInput,
  SwitchPaymentMethodInput,
} from "@/data/interfaces/repositories/reservation-repository.interface";
import { ReservationEntity } from "@/data/models/reservation.model";
import { AppError } from "@/lib/errors/app-error";

const RESERVATION_INCLUDE = {
  payments: true,
  review: {
    select: {
      id: true,
      rating: true,
      comment: true,
      reviewDate: true,
    },
  },
  villa: {
    select: {
      id: true,
      slug: true,
      name: true,
      address: true,
      photos: {
        orderBy: { sortOrder: "asc" as const },
      },
    },
  },
  customer: {
    select: {
      email: true,
      profile: {
        select: {
          fullName: true,
          phoneNumber: true,
        },
      },
    },
  },
} satisfies Prisma.ReservationInclude;

type ReservationWithRelations = Prisma.ReservationGetPayload<{
  include: typeof RESERVATION_INCLUDE;
}>;

type PaymentRecord = ReservationWithRelations["payments"][number];

export class PrismaReservationRepository implements IReservationRepository {
  private mapToEntity(record: ReservationWithRelations): ReservationEntity {
    const thumbnailPhoto =
      record.villa.photos.find((p) => p.isThumbnail)?.photoUrl ??
      record.villa.photos[0]?.photoUrl ??
      null;

    const customerName =
      record.customer.profile?.fullName?.trim() ||
      record.customer.email.split("@")[0];

    return {
      id: record.id,
      userId: record.userId,
      villaId: record.villaId,
      offerId: record.offerId,
      voucherId: record.voucherId,
      bookingCode: record.bookingCode,
      checkInDate: record.checkInDate,
      checkOutDate: record.checkOutDate,
      guestCount: record.guestCount,
      pricePerNightSnapshot: Number(record.pricePerNightSnapshot),
      subtotal: Number(record.subtotal),
      totalDiscount: Number(record.totalDiscount),
      totalPrice: Number(record.totalPrice),
      cancellationDeadlineDays: record.cancellationDeadlineDays,
      status: record.status,
      payments: record.payments.map((p: PaymentRecord) => ({
        id: p.id,
        reservationId: p.reservationId,
        paymentMethod: p.paymentMethod,
        transactionCode: p.transactionCode,
        amount: Number(p.amount),
        status: p.status,
        paidAt: p.paidAt,
        paymentProofUrl: p.paymentProofUrl,
        gatewayProvider: p.gatewayProvider,
        bankCode: p.bankCode,
        vaNumber: p.vaNumber,
        billerCode: p.billerCode,
        billKey: p.billKey,
        qrCodeUrl: p.qrCodeUrl,
        qrString: p.qrString,
        expiresAt: p.expiresAt,
        gatewayStatus: p.gatewayStatus,
      })),
      review: record.review
        ? {
            id: record.review.id,
            rating: record.review.rating,
            comment: record.review.comment,
            reviewDate: record.review.reviewDate,
          }
        : null,
      villa: {
        id: record.villa.id,
        slug: record.villa.slug,
        name: record.villa.name,
        address: record.villa.address,
        thumbnailUrl: thumbnailPhoto,
      },
      customer: {
        name: customerName,
        email: record.customer.email,
        phoneNumber: record.customer.profile?.phoneNumber ?? null,
      },
      createdAt: record.createdAt,
    };
  }

  async findById(id: string): Promise<ReservationEntity | null> {
    const record = await prisma.reservation.findUnique({
      where: { id },
      include: RESERVATION_INCLUDE,
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findByBookingCode(bookingCode: string): Promise<ReservationEntity | null> {
    const record = await prisma.reservation.findUnique({
      where: { bookingCode },
      include: RESERVATION_INCLUDE,
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findByTransactionCode(transactionCode: string): Promise<ReservationEntity | null> {
    const payment = await prisma.payment.findUnique({
      where: { transactionCode },
      include: {
        reservation: {
          include: RESERVATION_INCLUDE,
        },
      },
    });
    return payment ? this.mapToEntity(payment.reservation) : null;
  }

  async findByUserId(userId: string): Promise<ReservationEntity[]> {
    const records = await prisma.reservation.findMany({
      where: { userId },
      include: RESERVATION_INCLUDE,
      orderBy: { createdAt: "desc" },
    });
    return records.map((r) => this.mapToEntity(r));
  }

  async findByOwnerId(ownerId: string): Promise<ReservationEntity[]> {
    const records = await prisma.reservation.findMany({
      where: { villa: { ownerId } },
      include: RESERVATION_INCLUDE,
      orderBy: { createdAt: "desc" },
    });
    return records.map((r) => this.mapToEntity(r));
  }

  async createAtomicReservation(input: CreateAtomicReservationInput): Promise<ReservationEntity> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.$queryRaw`SELECT id_villa FROM villa WHERE id_villa = ${input.villaId} FOR UPDATE`;

      const overlappingReservation = await tx.reservation.findFirst({
        where: {
          villaId: input.villaId,
          status: { in: ["PENDING_PAYMENT", "CONFIRMED", "CHECKED_IN"] },
          checkInDate: { lt: input.checkOutDate },
          checkOutDate: { gt: input.checkInDate },
        },
        select: { id: true },
      });

      if (overlappingReservation) {
        throw new AppError(
          "Tanggal yang dipilih sudah dipesan oleh tamu lain.",
          409,
          "DATE_ALREADY_BOOKED"
        );
      }

      const blockedDate = await tx.villaBlockedDate.findFirst({
        where: {
          villaId: input.villaId,
          startDate: { lt: input.checkOutDate },
          endDate: { gt: input.checkInDate },
        },
        select: { id: true },
      });

      if (blockedDate) {
        throw new AppError(
          "Villa tidak tersedia pada rentang tanggal tersebut.",
          409,
          "DATE_BLOCKED_BY_OWNER"
        );
      }

      let effectivePricePerNight = input.defaultPricePerNight;
      if (input.offerId) {
        const offer = await tx.priceOffer.findUnique({
          where: { id: input.offerId },
          include: { conversation: true, reservation: true },
        });

        if (!offer) {
          throw new AppError("Penawaran harga tidak ditemukan.", 404);
        }
        if (
          offer.conversation.customerId !== input.userId ||
          offer.conversation.villaId !== input.villaId
        ) {
          throw new AppError("Penawaran harga tidak sesuai dengan akun atau villa ini.", 403);
        }
        if (offer.status !== "ACCEPTED") {
          throw new AppError("Penawaran harga belum disetujui.", 400);
        }
        if (new Date() > offer.expiresAt) {
          throw new AppError("Masa berlaku penawaran harga sudah berakhir.", 400);
        }
        if (offer.reservation) {
          throw new AppError("Penawaran harga ini sudah digunakan pada reservasi lain.", 409);
        }

        effectivePricePerNight = Number(offer.offeredPrice);
      }

      const subtotal = effectivePricePerNight * input.nights;
      let totalDiscount = 0;
      let appliedVoucherId: string | null = null;

      if (input.voucherCode) {
        const voucher = await tx.voucher.findUnique({
          where: { code: input.voucherCode.toUpperCase().trim() },
          include: {
            assignments: { where: { userId: input.userId } },
            _count: { select: { redemptions: true } },
          },
        });

        const now = new Date();
        if (!voucher || voucher.status !== "ACTIVE") {
          throw new AppError("Kode voucher tidak valid atau tidak aktif.", 400);
        }
        if (now < voucher.validFrom || now > voucher.validUntil) {
          throw new AppError("Voucher berada di luar periode berlaku.", 400);
        }
        if (voucher.visibility === "PRIVATE" && voucher.assignments.length === 0) {
          throw new AppError("Anda tidak memiliki hak akses untuk voucher privat ini.", 403);
        }
        if (voucher._count.redemptions >= voucher.quota) {
          throw new AppError("Kuota penggunaan voucher telah habis.", 400);
        }
        if (subtotal < Number(voucher.minTransaction)) {
          throw new AppError(
            `Minimal transaksi untuk voucher ini adalah Rp${Number(voucher.minTransaction).toLocaleString("id-ID")}.`,
            400
          );
        }

        const alreadyUsedByUser = await tx.voucherRedemption.findFirst({
          where: { voucherId: voucher.id, userId: input.userId },
          select: { id: true },
        });
        if (alreadyUsedByUser) {
          throw new AppError("Anda sudah pernah menggunakan voucher ini.", 400);
        }

        if (voucher.discountType === "PERCENTAGE") {
          const rawDiscount = (subtotal * Number(voucher.discountValue)) / 100;
          totalDiscount =
            voucher.maxDiscount !== null
              ? Math.min(rawDiscount, Number(voucher.maxDiscount))
              : rawDiscount;
        } else {
          totalDiscount = Number(voucher.discountValue);
        }

        totalDiscount = Math.min(totalDiscount, subtotal);
        appliedVoucherId = voucher.id;
      }

      const totalPrice = Math.max(0, subtotal - totalDiscount);

      const created = await tx.reservation.create({
        data: {
          userId: input.userId,
          villaId: input.villaId,
          offerId: input.offerId ?? null,
          voucherId: appliedVoucherId,
          bookingCode: input.bookingCode,
          checkInDate: input.checkInDate,
          checkOutDate: input.checkOutDate,
          guestCount: input.guestCount,
          pricePerNightSnapshot: effectivePricePerNight,
          subtotal,
          totalDiscount,
          totalPrice,
          cancellationDeadlineDays: input.cancellationDeadlineDays,
          status: "PENDING_PAYMENT",
          payments: {
            create: {
              paymentMethod: input.paymentMethod,
              transactionCode: input.transactionCode,
              amount: totalPrice,
              status: "PENDING",
              gatewayProvider: "MIDTRANS",
            },
          },
          ...(appliedVoucherId && {
            voucherRedemption: {
              create: {
                voucherId: appliedVoucherId,
                userId: input.userId,
              },
            },
          }),
        },
        include: RESERVATION_INCLUDE,
      });

      return this.mapToEntity(created);
    });
  }

  async saveMidtransChargeDetails(input: SaveMidtransChargeInput): Promise<ReservationEntity> {
    const payment = await prisma.payment.update({
      where: { transactionCode: input.transactionCode },
      data: {
        gatewayProvider: "MIDTRANS",
        bankCode: input.bankCode,
        vaNumber: input.vaNumber,
        billerCode: input.billerCode,
        billKey: input.billKey,
        qrCodeUrl: input.qrCodeUrl,
        qrString: input.qrString,
        expiresAt: input.expiresAt,
        gatewayStatus: input.gatewayStatus,
        rawResponse: input.rawResponse as Prisma.InputJsonValue,
      },
      include: {
        reservation: {
          include: RESERVATION_INCLUDE,
        },
      },
    });

    return this.mapToEntity(payment.reservation);
  }

  async markPaymentPaidAndConfirmReservation(
    transactionCode: string,
    paymentProofUrl?: string
  ): Promise<ReservationEntity> {
    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const payment = await tx.payment.findUnique({
        where: { transactionCode },
        include: { reservation: { include: RESERVATION_INCLUDE } },
      });

      if (!payment) {
        throw new AppError("Transaksi pembayaran tidak ditemukan.", 404);
      }

      if (payment.status === "PAID") {
        return payment.reservation;
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          gatewayStatus: "settlement",
          paidAt: new Date(),
          ...(paymentProofUrl && { paymentProofUrl }),
        },
      });

      return tx.reservation.update({
        where: { id: payment.reservationId },
        data: { status: "CONFIRMED" },
        include: RESERVATION_INCLUDE,
      });
    });

    return this.mapToEntity(updated);
  }

  async markPaymentFailedAndReleaseDates(
    transactionCode: string,
    gatewayStatus: string,
    reason: string
  ): Promise<ReservationEntity> {
    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const payment = await tx.payment.findUnique({
        where: { transactionCode },
        include: { reservation: { include: RESERVATION_INCLUDE } },
      });

      if (!payment) {
        throw new AppError("Transaksi pembayaran tidak ditemukan.", 404);
      }

      if (payment.status === "PAID") {
        return payment.reservation;
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          gatewayStatus,
        },
      });

      await tx.voucherRedemption.deleteMany({
        where: { reservationId: payment.reservationId },
      });

      return tx.reservation.update({
        where: { id: payment.reservationId },
        data: {
          status: gatewayStatus === "expire" ? "EXPIRED" : "CANCELLED",
          cancellationReason: reason,
          cancelledAt: new Date(),
        },
        include: RESERVATION_INCLUDE,
      });
    });

    return this.mapToEntity(updated);
  }

  async switchPaymentMethod(input: SwitchPaymentMethodInput): Promise<ReservationEntity> {
    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const reservation = await tx.reservation.findUnique({
        where: { id: input.reservationId },
        include: { payments: true },
      });

      if (!reservation) {
        throw new AppError("Reservasi tidak ditemukan.", 404);
      }
      if (reservation.status !== "PENDING_PAYMENT") {
        throw new AppError(
          "Metode pembayaran hanya dapat diubah saat status menunggu pembayaran.",
          400
        );
      }

      // Tandai tagihan PENDING sebelumnya sebagai FAILED (diganti metode baru)
      await tx.payment.updateMany({
        where: {
          reservationId: input.reservationId,
          status: "PENDING",
        },
        data: {
          status: "FAILED",
          gatewayStatus: "replaced_by_user",
        },
      });

      // Buat record pembayaran baru dengan detail VA / Bill Key / QRIS dari Midtrans
      await tx.payment.create({
        data: {
          reservationId: input.reservationId,
          paymentMethod: input.newPaymentMethod,
          transactionCode: input.newTransactionCode,
          amount: input.amount,
          status: "PENDING",
          gatewayProvider: "MIDTRANS",
          bankCode: input.chargeDetails.bankCode,
          vaNumber: input.chargeDetails.vaNumber,
          billerCode: input.chargeDetails.billerCode,
          billKey: input.chargeDetails.billKey,
          qrCodeUrl: input.chargeDetails.qrCodeUrl,
          qrString: input.chargeDetails.qrString,
          expiresAt: input.chargeDetails.expiresAt,
          gatewayStatus: input.chargeDetails.gatewayStatus,
          rawResponse: input.chargeDetails.rawResponse as Prisma.InputJsonValue,
        },
      });

      return tx.reservation.findUniqueOrThrow({
        where: { id: input.reservationId },
        include: RESERVATION_INCLUDE,
      });
    });

    return this.mapToEntity(updated);
  }
}
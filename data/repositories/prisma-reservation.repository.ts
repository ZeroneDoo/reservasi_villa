import { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import {
  CreateAtomicReservationInput,
  IReservationRepository,
} from "@/data/interfaces/repositories/reservation-repository.interface";
import { ReservationEntity } from "@/data/models/reservation.model";
import { AppError } from "@/lib/errors/app-error";

type ReservationWithPayments = Prisma.ReservationGetPayload<{
  include: { payments: true };
}>;

type PaymentRecord = ReservationWithPayments["payments"][number];

export class PrismaReservationRepository implements IReservationRepository {
  private mapToEntity(record: ReservationWithPayments): ReservationEntity {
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
      })),
      createdAt: record.createdAt,
    };
  }

  async findById(id: string): Promise<ReservationEntity | null> {
    const record = await prisma.reservation.findUnique({
      where: { id },
      include: { payments: true },
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findByBookingCode(bookingCode: string): Promise<ReservationEntity | null> {
    const record = await prisma.reservation.findUnique({
      where: { bookingCode },
      include: { payments: true },
    });
    return record ? this.mapToEntity(record) : null;
  }

  async findByUserId(userId: string): Promise<ReservationEntity[]> {
    const records: ReservationWithPayments[] = await prisma.reservation.findMany({
      where: { userId },
      include: { payments: true },
      orderBy: { createdAt: "desc" },
    });
    return records.map((r: ReservationWithPayments) => this.mapToEntity(r));
  }

  async findByOwnerId(ownerId: string): Promise<ReservationEntity[]> {
    const records: ReservationWithPayments[] = await prisma.reservation.findMany({
      where: { villa: { ownerId } },
      include: { payments: true },
      orderBy: { createdAt: "desc" },
    });
    return records.map((r: ReservationWithPayments) => this.mapToEntity(r));
  }

  async createAtomicReservation(input: CreateAtomicReservationInput): Promise<ReservationEntity> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Row-level lock pada villa untuk mencegah double booking bersamaan
      await tx.$queryRaw`SELECT id_villa FROM villa WHERE id_villa = ${input.villaId} FOR UPDATE`;

      // 2. Cek bentrok dengan reservasi aktif lainnya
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

      // 3. Cek bentrok dengan tanggal yang diblokir Owner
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

      // 4. Validasi PriceOffer jika customer menggunakan harga hasil negosiasi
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

      // 5. Validasi dan hitung Voucher jika digunakan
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

      // 6. Simpan Reservation, Payment awal (PENDING), dan VoucherRedemption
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
        include: { payments: true },
      });

      return this.mapToEntity(created);
    });
  }

  async markPaymentPaidAndConfirmReservation(
    transactionCode: string,
    paymentProofUrl?: string
  ): Promise<ReservationEntity> {
    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const payment = await tx.payment.findUnique({
        where: { transactionCode },
        include: { reservation: true },
      });

      if (!payment) {
        throw new AppError("Transaksi pembayaran tidak ditemukan.", 404);
      }
      if (payment.status === "PAID") {
        throw new AppError("Pembayaran ini sudah diverifikasi sebelumnya.", 400);
      }
      if (payment.reservation.status !== "PENDING_PAYMENT") {
        throw new AppError("Status reservasi tidak valid untuk konfirmasi pembayaran.", 400);
      }

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          ...(paymentProofUrl && { paymentProofUrl }),
        },
      });

      return tx.reservation.update({
        where: { id: payment.reservationId },
        data: { status: "CONFIRMED" },
        include: { payments: true },
      });
    });

    return this.mapToEntity(updated);
  }
}
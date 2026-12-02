import crypto from "crypto";
import { ConfirmPaymentDTO, CreateReservationDTO } from "@/data/dto/reservation.dto";
import { IReservationRepository } from "@/data/interfaces/repositories/reservation-repository.interface";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { ReservationEntity } from "@/data/models/reservation.model";
import {
  CustomPaymentMethod,
  MidtransCoreClient,
} from "@/infrastructure/payment/midtrans-core.client";
import { AppError } from "@/lib/errors/app-error";
import { NotificationDispatcherService } from "./notification-dispatcher.service";

export interface MidtransWebhookPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
}

export class ReservationService {
  constructor(
    private readonly reservationRepository: IReservationRepository,
    private readonly villaRepository: IVillaRepository,
    private readonly midtransClient: MidtransCoreClient,
    private readonly notificationDispatcher?: NotificationDispatcherService
  ) {}

  private parseDateUTC(dateStr: string): Date {
    const parsed = new Date(`${dateStr}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError("Format tanggal tidak valid (gunakan YYYY-MM-DD).", 400);
    }
    return parsed;
  }

  private generateCode(prefix: string): string {
    const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
    const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    return `${prefix}-${datePart}-${randomPart}`;
  }

  private formatDateID(date: Date): string {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

  private formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  private async dispatchPaymentConfirmedOnce(
    wasAlreadyPaid: boolean,
    reservation: ReservationEntity
  ): Promise<void> {
    if (wasAlreadyPaid || !this.notificationDispatcher) return;

    const villa = await this.villaRepository.findById(reservation.villaId);
    if (!villa) return;

    await this.notificationDispatcher.notifyPaymentConfirmed({
      reservationId: reservation.id,
      bookingCode: reservation.bookingCode,
      customerId: reservation.userId,
      customerName: reservation.customer?.name ?? "-",
      ownerId: villa.ownerId,
      villaName: reservation.villa?.name ?? "-",
      checkInDate: this.formatDateID(reservation.checkInDate),
      checkOutDate: this.formatDateID(reservation.checkOutDate),
      guestCount: reservation.guestCount,
      totalPriceFormatted: this.formatRupiah(reservation.totalPrice),
    });
  }

  async getCustomerReservations(userId: string): Promise<ReservationEntity[]> {
    return this.reservationRepository.findByUserId(userId);
  }

  async getOwnerReservations(ownerId: string): Promise<ReservationEntity[]> {
    return this.reservationRepository.findByOwnerId(ownerId);
  }

  async createReservation(payload: CreateReservationDTO): Promise<ReservationEntity> {
    const villa = await this.villaRepository.findById(payload.villaId);
    if (!villa || villa.verificationStatus !== "APPROVED" || villa.operationalStatus !== "ACTIVE") {
      throw new AppError("Villa tidak ditemukan atau tidak aktif.", 404);
    }

    if (villa.ownerId === payload.userId) {
      throw new AppError("Pemilik villa tidak dapat memesan propertinya sendiri.", 400);
    }

    if (payload.guestCount < 1 || payload.guestCount > villa.guestCapacity) {
      throw new AppError(
        `Jumlah tamu melebihi kapasitas maksimal villa (${villa.guestCapacity} tamu).`,
        400
      );
    }

    const checkIn = this.parseDateUTC(payload.checkInDate);
    const checkOut = this.parseDateUTC(payload.checkOutDate);
    const todayUTC = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");

    if (checkIn < todayUTC) {
      throw new AppError("Tanggal check-in tidak boleh di masa lalu.", 400);
    }
    if (checkOut <= checkIn) {
      throw new AppError("Tanggal check-out harus minimal 1 malam setelah check-in.", 400);
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / msPerDay);
    const transactionCode = this.generateCode("TRX");

    // 1. Kunci tanggal & buat record reservasi awal di MySQL
    const reservation = await this.reservationRepository.createAtomicReservation({
      userId: payload.userId,
      villaId: villa.id,
      offerId: payload.offerId,
      voucherCode: payload.voucherCode,
      bookingCode: this.generateCode("RSV"),
      checkInDate: checkIn,
      checkOutDate: checkOut,
      nights,
      guestCount: payload.guestCount,
      defaultPricePerNight: villa.pricePerNight,
      cancellationDeadlineDays: villa.cancellationDeadlineDays,
      paymentMethod: payload.paymentMethod,
      transactionCode,
    });

    // 2. Request VA / Bill Key / QRIS langsung ke Midtrans Core API Sandbox
    try {
      const chargeResult = await this.midtransClient.charge({
        orderId: transactionCode,
        grossAmount: reservation.totalPrice,
        paymentMethod: payload.paymentMethod as CustomPaymentMethod,
        bookingCode: reservation.bookingCode,
        villaName: villa.name,
      });

      return await this.reservationRepository.saveMidtransChargeDetails({
        transactionCode,
        bankCode: chargeResult.bankCode,
        vaNumber: chargeResult.vaNumber,
        billerCode: chargeResult.billerCode,
        billKey: chargeResult.billKey,
        qrCodeUrl: chargeResult.qrCodeUrl,
        qrString: chargeResult.qrString,
        expiresAt: chargeResult.expiresAt,
        gatewayStatus: chargeResult.transactionStatus,
        rawResponse: chargeResult.rawResponse,
      });
    } catch (error) {
      // Lepas kunci tanggal jika Midtrans Sandbox gagal memproses tagihan
      await this.reservationRepository.markPaymentFailedAndReleaseDates(
        transactionCode,
        "charge_failed",
        "Gagal membuat tagihan pada Midtrans Sandbox."
      );
      throw error;
    }
  }

  async syncMidtransStatus(transactionCode: string, requesterId: string): Promise<ReservationEntity> {
    const existing = await this.reservationRepository.findByTransactionCode(transactionCode);
    if (!existing) {
      throw new AppError("Transaksi pembayaran tidak ditemukan.", 404);
    }
    if (existing.userId !== requesterId) {
      throw new AppError("Anda tidak berhak mengakses transaksi ini.", 403);
    }

    const status = await this.midtransClient.getTransactionStatus(transactionCode);
    return this.applyMidtransTransactionStatus(
      transactionCode,
      status.transactionStatus,
      status.fraudStatus
    );
  }

  async handleMidtransWebhook(payload: MidtransWebhookPayload): Promise<ReservationEntity> {
    const isValidSignature = this.midtransClient.verifySignatureKey({
      orderId: payload.order_id,
      statusCode: payload.status_code,
      grossAmount: payload.gross_amount,
      signatureKey: payload.signature_key,
    });

    if (!isValidSignature) {
      throw new AppError("Signature key Midtrans tidak valid.", 401, "INVALID_SIGNATURE");
    }

    return this.applyMidtransTransactionStatus(
      payload.order_id,
      payload.transaction_status,
      payload.fraud_status
    );
  }

  private async applyMidtransTransactionStatus(
    transactionCode: string,
    transactionStatus: string,
    fraudStatus?: string
  ): Promise<ReservationEntity> {
    if (
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept")
    ) {
      const existing = await this.reservationRepository.findByTransactionCode(transactionCode);
      const wasAlreadyPaid = Boolean(
        existing?.payments.some((p) => p.transactionCode === transactionCode && p.status === "PAID")
      );

      const confirmed = await this.reservationRepository.markPaymentPaidAndConfirmReservation(transactionCode);
      await this.dispatchPaymentConfirmedOnce(wasAlreadyPaid, confirmed);
      
      return confirmed;
    }

    if (
      transactionStatus === "expire" ||
      transactionStatus === "cancel" ||
      transactionStatus === "deny"
    ) {
      return this.reservationRepository.markPaymentFailedAndReleaseDates(
        transactionCode,
        transactionStatus,
        `Pembayaran ${transactionStatus} dari Midtrans Sandbox.`
      );
    }

    const current = await this.reservationRepository.findByTransactionCode(transactionCode);
    if (!current) {
      throw new AppError("Reservasi tidak ditemukan.", 404);
    }
    return current;
  }

  async confirmPayment(payload: ConfirmPaymentDTO): Promise<ReservationEntity> {
    const existing = await this.reservationRepository.findByTransactionCode(payload.transactionCode);
    const wasAlreadyPaid = Boolean(
      existing?.payments.some(
        (p) => p.transactionCode === payload.transactionCode && p.status === "PAID"
      )
    );
    const confirmed = await this.reservationRepository.markPaymentPaidAndConfirmReservation(
      payload.transactionCode,
      payload.paymentProofUrl
    );

    await this.dispatchPaymentConfirmedOnce(wasAlreadyPaid, confirmed);
    return confirmed;
  }

  async cancelPendingPayment(
    reservationId: string,
    requesterId: string,
    reason?: string
  ): Promise<ReservationEntity> {
    const reservation = await this.reservationRepository.findById(reservationId);
    if (!reservation) {
      throw new AppError("Reservasi tidak ditemukan.", 404);
    }
    if (reservation.userId !== requesterId) {
      throw new AppError("Anda tidak berhak membatalkan reservasi ini.", 403);
    }
    if (reservation.status !== "PENDING_PAYMENT") {
      throw new AppError(
        "Hanya reservasi yang menunggu pembayaran yang dapat dibatalkan.",
        400
      );
    }

    const activePayment =
      reservation.payments.find((p) => p.status === "PENDING") ??
      reservation.payments[0];

    if (!activePayment) {
      throw new AppError("Data transaksi pembayaran tidak ditemukan.", 404);
    }

    // Batalkan tagihan aktif di Midtrans Sandbox (aman jika sudah expired/belum terbayar)
    await this.midtransClient.cancelTransaction(activePayment.transactionCode);

    // Ubah status reservasi menjadi CANCELLED, tandai payment FAILED, & buka kembali tanggal villa
    return this.reservationRepository.markPaymentFailedAndReleaseDates(
      activePayment.transactionCode,
      "cancel",
      reason?.trim() || "Dibatalkan oleh pelanggan sebelum pembayaran."
    );
  }

  async changePaymentMethod(params: {
    reservationId: string;
    requesterId: string;
    newPaymentMethod: CustomPaymentMethod;
  }): Promise<ReservationEntity> {
    const reservation = await this.reservationRepository.findById(params.reservationId);
    if (!reservation) {
      throw new AppError("Reservasi tidak ditemukan.", 404);
    }
    if (reservation.userId !== params.requesterId) {
      throw new AppError("Anda tidak berhak mengubah reservasi ini.", 403);
    }
    if (reservation.status !== "PENDING_PAYMENT") {
      throw new AppError(
        "Metode pembayaran tidak dapat diubah karena status reservasi sudah diproses.",
        400
      );
    }

    const villa = await this.villaRepository.findById(reservation.villaId);
    const villaName = villa?.name || "VillaStay";

    // Batalkan transaksi lama di Midtrans secara best-effort
    const currentPending = reservation.payments.find((p) => p.status === "PENDING");
    if (currentPending) {
      await this.midtransClient.cancelTransaction(currentPending.transactionCode);
    }

    const newTransactionCode = this.generateCode("TRX");
    const chargeResult = await this.midtransClient.charge({
      orderId: newTransactionCode,
      grossAmount: reservation.totalPrice,
      paymentMethod: params.newPaymentMethod,
      bookingCode: reservation.bookingCode,
      villaName,
    });

    return this.reservationRepository.switchPaymentMethod({
      reservationId: reservation.id,
      newPaymentMethod: params.newPaymentMethod,
      newTransactionCode,
      amount: reservation.totalPrice,
      chargeDetails: {
        bankCode: chargeResult.bankCode,
        vaNumber: chargeResult.vaNumber,
        billerCode: chargeResult.billerCode,
        billKey: chargeResult.billKey,
        qrCodeUrl: chargeResult.qrCodeUrl,
        qrString: chargeResult.qrString,
        expiresAt: chargeResult.expiresAt,
        gatewayStatus: chargeResult.transactionStatus,
        rawResponse: chargeResult.rawResponse,
      },
    });
  }
}
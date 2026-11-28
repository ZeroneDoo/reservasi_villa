import crypto from "crypto";
import { ConfirmPaymentDTO, CreateReservationDTO } from "@/data/dto/reservation.dto";
import { IReservationRepository } from "@/data/interfaces/repositories/reservation-repository.interface";
import { IVillaRepository } from "@/data/interfaces/repositories/villa-repository.interface";
import { ReservationEntity } from "@/data/models/reservation.model";
import { AppError } from "@/lib/errors/app-error";

export class ReservationService {
  constructor(
    private readonly reservationRepository: IReservationRepository,
    private readonly villaRepository: IVillaRepository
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

    return this.reservationRepository.createAtomicReservation({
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
      transactionCode: this.generateCode("TRX"),
    });
  }

  async confirmPayment(payload: ConfirmPaymentDTO): Promise<ReservationEntity> {
    return this.reservationRepository.markPaymentPaidAndConfirmReservation(
      payload.transactionCode,
      payload.paymentProofUrl
    );
  }
}
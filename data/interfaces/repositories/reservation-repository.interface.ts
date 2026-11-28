import { ReservationEntity } from "@/data/models/reservation.model";

export interface CreateAtomicReservationInput {
  userId: string;
  villaId: string;
  offerId?: string;
  voucherCode?: string;
  bookingCode: string;
  checkInDate: Date;
  checkOutDate: Date;
  nights: number;
  guestCount: number;
  defaultPricePerNight: number;
  cancellationDeadlineDays: number;
  paymentMethod: string;
  transactionCode: string;
}

export interface IReservationRepository {
  findById(id: string): Promise<ReservationEntity | null>;
  findByBookingCode(bookingCode: string): Promise<ReservationEntity | null>;
  findByUserId(userId: string): Promise<ReservationEntity[]>;
  findByOwnerId(ownerId: string): Promise<ReservationEntity[]>;
  createAtomicReservation(input: CreateAtomicReservationInput): Promise<ReservationEntity>;
  markPaymentPaidAndConfirmReservation(
    transactionCode: string,
    paymentProofUrl?: string
  ): Promise<ReservationEntity>;
}
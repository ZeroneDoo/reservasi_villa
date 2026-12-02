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

export interface SaveMidtransChargeInput {
  transactionCode: string;
  bankCode: string | null;
  vaNumber: string | null;
  billerCode: string | null;
  billKey: string | null;
  qrCodeUrl: string | null;
  qrString: string | null;
  expiresAt: Date | null;
  gatewayStatus: string;
  rawResponse: Record<string, unknown>;
}

export interface SwitchPaymentMethodInput {
  reservationId: string;
  newPaymentMethod: string;
  newTransactionCode: string;
  amount: number;
  chargeDetails: Omit<SaveMidtransChargeInput, "transactionCode">;
}

export interface IReservationRepository {
  findById(id: string): Promise<ReservationEntity | null>;
  findByBookingCode(bookingCode: string): Promise<ReservationEntity | null>;
  findByTransactionCode(transactionCode: string): Promise<ReservationEntity | null>;
  findByUserId(userId: string): Promise<ReservationEntity[]>;
  findByOwnerId(ownerId: string): Promise<ReservationEntity[]>;
  createAtomicReservation(input: CreateAtomicReservationInput): Promise<ReservationEntity>;
  saveMidtransChargeDetails(input: SaveMidtransChargeInput): Promise<ReservationEntity>;
  markPaymentPaidAndConfirmReservation(
    transactionCode: string,
    paymentProofUrl?: string
  ): Promise<ReservationEntity>;
  markPaymentFailedAndReleaseDates(
    transactionCode: string,
    gatewayStatus: string,
    reason: string
  ): Promise<ReservationEntity>;
  switchPaymentMethod(input: SwitchPaymentMethodInput): Promise<ReservationEntity>;
}
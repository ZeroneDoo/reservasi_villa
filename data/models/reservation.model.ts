export type ReservationStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface PaymentEntity {
  id: string;
  reservationId: string;
  paymentMethod: string;
  transactionCode: string;
  amount: number;
  status: PaymentStatus;
  paidAt: Date | null;
  paymentProofUrl: string | null;
}

export interface ReservationEntity {
  id: string;
  userId: string;
  villaId: string;
  offerId: string | null;
  voucherId: string | null;
  bookingCode: string;
  checkInDate: Date;
  checkOutDate: Date;
  guestCount: number;
  pricePerNightSnapshot: number;
  subtotal: number;
  totalDiscount: number;
  totalPrice: number;
  cancellationDeadlineDays: number;
  status: ReservationStatus;
  payments: PaymentEntity[];
  createdAt: Date;
}
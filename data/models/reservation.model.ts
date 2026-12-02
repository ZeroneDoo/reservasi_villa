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
  gatewayProvider?: string | null;
  bankCode?: string | null;
  vaNumber?: string | null;
  billerCode?: string | null;
  billKey?: string | null;
  qrCodeUrl?: string | null;
  qrString?: string | null;
  expiresAt?: Date | null;
  gatewayStatus?: string | null;
}

export interface ReservationReviewSummary {
  id: string;
  rating: number;
  comment: string;
  reviewDate: Date | string;
}

export interface ReservationVillaSummary {
  id: string;
  slug: string;
  name: string;
  address: string;
  thumbnailUrl: string | null;
}

export interface ReservationCustomerSummary {
  name: string;
  email: string;
  phoneNumber: string | null;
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
  villa?: ReservationVillaSummary;
  customer?: ReservationCustomerSummary;
  review?: ReservationReviewSummary | null;
  createdAt: Date;
}
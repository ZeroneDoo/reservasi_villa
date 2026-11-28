export interface CreateReservationDTO {
  userId: string;
  villaId: string;
  checkInDate: string;  // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  guestCount: number;
  offerId?: string;
  voucherCode?: string;
  paymentMethod: string;
}

export interface ConfirmPaymentDTO {
  transactionCode: string;
  paymentProofUrl?: string;
}
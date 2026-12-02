"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReservationEntity } from "@/data/models/reservation.model";
import { reservationKeys } from "../query-keys/reservation-keys";

export interface CreateReservationInput {
  villaId: string;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  offerId?: string;
  voucherCode?: string;
  paymentMethod: string;
}

export interface ConfirmPaymentInput {
  transactionCode: string;
  paymentProofUrl?: string;
}

async function fetchReservations(): Promise<ReservationEntity[]> {
  const res = await fetch("/api/reservations", { cache: "no-store" });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || "Gagal memuat daftar reservasi.");
  }

  return json.data;
}

export function useReservations() {
  return useQuery({
    queryKey: reservationKeys.lists(),
    queryFn: fetchReservations,
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateReservationInput): Promise<ReservationEntity> => {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal membuat reservasi villa.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
    },
  });
}

export function useSyncPaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transactionCode: string): Promise<ReservationEntity> => {
      const res = await fetch(`/api/payments/${encodeURIComponent(transactionCode)}/sync`, {
        method: "POST",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memeriksa status pembayaran.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
    },
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ConfirmPaymentInput): Promise<ReservationEntity> => {
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memverifikasi pembayaran.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
    },
  });
}

export function useCancelReservationPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      reservationId: string;
      reason?: string;
    }): Promise<ReservationEntity> => {
      const res = await fetch(
        `/api/reservations/${encodeURIComponent(params.reservationId)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: params.reason }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal membatalkan pembayaran.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
      queryClient.invalidateQueries({ queryKey: ["villas"] });
    },
  });
}

export function useChangePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      reservationId: string;
      paymentMethod: string;
    }): Promise<ReservationEntity> => {
      const res = await fetch(
        `/api/reservations/${encodeURIComponent(params.reservationId)}/payment-method`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentMethod: params.paymentMethod }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengganti metode pembayaran.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all });
    },
  });
}
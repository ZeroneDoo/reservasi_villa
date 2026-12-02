"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { OwnerApplicationEntity } from "@/data/models/owner-verification.model";

export type VillaDocumentType =
  | "AKTA_JUAL_BELI"
  | "SHM"
  | "IMB_PBG"
  | "SURAT_KUASA"
  | "OTHER";

export interface VillaLegalDocumentItem {
  id: string;
  documentType: VillaDocumentType;
  documentNumber: string | null;
  fileUrl: string;
  fileName: string;
  createdAt?: string;
}

export interface OwnerVillaItem {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  description: string;
  address: string;
  pricePerNight: number;
  guestCapacity: number;
  bedroomCount: number;
  bathroomCount: number;
  latitude: number | null;
  longitude: number | null;
  checkInTime: string;
  checkOutTime: string;
  cancellationDeadlineDays: number;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  operationalStatus: "ACTIVE" | "INACTIVE";
  photos: {
    id: string;
    photoUrl: string;
    caption: string | null;
    isThumbnail: boolean;
    sortOrder: number;
  }[];
  documents: VillaLegalDocumentItem[];
  facilities: {
    facilityId: string;
    name: string;
    icon: string | null;
    notes: string | null;
  }[];
  counts: {
    reservations: number;
    surveyRequests: number;
    blockedDates: number;
  };
  createdAt: string;
}

export interface OwnerSurveyItem {
  id: string;
  userId: string;
  villaId: string;
  surveyDate: string;
  startTime: string;
  endTime: string;
  notes: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED";
  rejectionReason: string | null;
  createdAt: string;
  villa: {
    id: string;
    name: string;
    slug: string;
    address: string;
  };
  customer: {
    id: string;
    email: string;
    profile: {
      fullName: string;
      phoneNumber: string | null;
    } | null;
  };
}

export interface OwnerReservationPaymentItem {
  id: string;
  paymentMethod: string;
  transactionCode: string;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | string;
  paidAt: string | null;
  bankCode?: string | null;
  vaNumber?: string | null;
  billerCode?: string | null;
  billKey?: string | null;
  gatewayProvider?: string | null;
  gatewayStatus?: string | null;
  expiresAt?: string | null;
}

export interface OwnerReservationItem {
  id: string;
  bookingCode: string;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  pricePerNightSnapshot?: number;
  subtotal?: number;
  totalDiscount?: number;
  totalPrice: number;
  status:
    | "PENDING_PAYMENT"
    | "CONFIRMED"
    | "CHECKED_IN"
    | "COMPLETED"
    | "CANCELLED"
    | "EXPIRED";
  createdAt: string;
  villa: {
    id: string;
    name: string;
    slug: string;
    address?: string;
    checkInTime: string;
    checkOutTime: string;
    photos?: Array<{
      photoUrl: string;
    }>;
  };
  customer: {
    id: string;
    email: string;
    profile: {
      fullName: string;
      phoneNumber: string | null;
      avatar?: string | null;
    } | null;
  };
  payments: OwnerReservationPaymentItem[];
}

export interface BlockedDateItem {
  id: string;
  villaId: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  createdAt: string;
}

export interface MasterFacility {
  id: string;
  name: string;
  icon: string | null;
}

export interface OwnerOverviewData {
  role: "OWNER" | "CUSTOMER" | "ADMIN";
  verification: {
    id: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    fullName: string;
    identityNumber: string;
    rejectionReason: string | null;
    createdAt: string;
    documentsCount: number;
  } | null;
  summary: {
    totalVillas: number;
    approvedVillas: number;
    pendingSurveysCount: number;
    activeReservationsCount: number;
    totalConfirmedRevenue: number;
  };
  recentSurveys: OwnerSurveyItem[];
  recentReservations: OwnerReservationItem[];
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(
      json?.error?.message || json?.message || "Permintaan gagal diproses."
    );
  }
  return json.data as T;
}

export function useOwnerOverview() {
  return useQuery({
    queryKey: ["owner-overview"],
    queryFn: () => fetchJson<OwnerOverviewData>("/api/owner/overview"),
  });
}

export function useOwnerApplication() {
  return useQuery({
    queryKey: ["owner-application"],
    queryFn: () =>
      fetchJson<OwnerApplicationEntity | null>("/api/owner-applications"),
  });
}

export function useSubmitOwnerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      fullName: string;
      identityNumber: string;
      documents: {
        documentType: "KTP" | "NPWP" | "PROPERTY_DEED" | "OTHER";
        fileUrl: string;
        fileName: string;
      }[];
    }) =>
      fetchJson<OwnerApplicationEntity>("/api/owner-applications", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-application"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useMasterFacilities() {
  return useQuery({
    queryKey: ["master-facilities"],
    queryFn: () => fetchJson<MasterFacility[]>("/api/facilities"),
    staleTime: 5 * 60 * 1000,
  });
}

export function useOwnerVillas() {
  return useQuery({
    queryKey: ["owner-villas"],
    queryFn: () => fetchJson<OwnerVillaItem[]>("/api/owner/villas"),
  });
}

export function useCreateOwnerVilla() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      fetchJson<OwnerVillaItem>("/api/villas", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-villas"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useUpdateOwnerVilla() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      villaId,
      payload,
    }: {
      villaId: string;
      payload: Record<string, unknown>;
    }) =>
      fetchJson<OwnerVillaItem>(`/api/owner/villas/${villaId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-villas"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useVillaBlockedDates(villaId: string | null) {
  return useQuery({
    queryKey: ["villa-blocked-dates", villaId],
    queryFn: () =>
      fetchJson<BlockedDateItem[]>(`/api/owner/villas/${villaId}/blocked-dates`),
    enabled: Boolean(villaId),
  });
}

export function useAddVillaBlockedDate(villaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      startDate: string;
      endDate: string;
      reason?: string;
    }) =>
      fetchJson<BlockedDateItem>(`/api/owner/villas/${villaId}/blocked-dates`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["villa-blocked-dates", villaId],
      });
      queryClient.invalidateQueries({ queryKey: ["owner-villas"] });
    },
  });
}

export function useDeleteVillaBlockedDate(villaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (blockId: string) =>
      fetchJson<{ id: string }>(
        `/api/owner/villas/${villaId}/blocked-dates/${blockId}`,
        { method: "DELETE" }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["villa-blocked-dates", villaId],
      });
      queryClient.invalidateQueries({ queryKey: ["owner-villas"] });
    },
  });
}

export function useOwnerSurveys() {
  return useQuery({
    queryKey: ["owner-surveys"],
    queryFn: () => fetchJson<OwnerSurveyItem[]>("/api/owner/surveys"),
  });
}

export function useApproveOwnerSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (surveyId: string) =>
      fetchJson(`/api/surveys/${surveyId}/approve`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-surveys"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useRejectOwnerSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      surveyId,
      rejectionReason,
    }: {
      surveyId: string;
      rejectionReason: string;
    }) =>
      fetchJson(`/api/surveys/${surveyId}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ rejectionReason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-surveys"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useOwnerReservations() {
  return useQuery({
    queryKey: ["owner-reservations"],
    queryFn: () => fetchJson<OwnerReservationItem[]>("/api/owner/reservations"),
  });
}

export function useUpdateOwnerReservationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reservationId,
      status,
    }: {
      reservationId: string;
      status: "CHECKED_IN" | "COMPLETED";
    }) =>
      fetchJson(`/api/owner/reservations/${reservationId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-reservations"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export interface OwnerProfileData {
  id: string;
  email: string;
  role: "OWNER" | "CUSTOMER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  createdAt: string;
  profile: {
    fullName: string;
    phoneNumber: string | null;
    gender: "MALE" | "FEMALE" | "OTHER" | null;
    avatar: string | null;
    updatedAt: string | null;
  };
  kyc: {
    id: string;
    legalFullName: string;
    identityNumber: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    verifiedAt: string | null;
    rejectionReason: string | null;
    documentsCount: number;
  } | null;
}

export function useOwnerProfile() {
  return useQuery({
    queryKey: ["owner-profile"],
    queryFn: () => fetchJson<OwnerProfileData>("/api/owner/profile"),
  });
}

export function useUpdateOwnerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      fullName: string;
      phoneNumber?: string | null;
      gender?: "MALE" | "FEMALE" | "OTHER" | null;
      avatar?: string | null;
    }) =>
      fetchJson<OwnerProfileData["profile"]>("/api/owner/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-profile"] });
      queryClient.invalidateQueries({ queryKey: ["owner-overview"] });
    },
  });
}

export function useUploadOwnerAvatar() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/owner/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(
          json?.error?.message ||
            json?.message ||
            "Gagal mengunggah foto profil."
        );
      }
      return json.data as { avatarUrl: string; fileName: string };
    },
  });
}

export function useUpdateOwnerCredentials() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      currentPassword: string;
      email: string;
      newPassword?: string;
      confirmNewPassword?: string;
    }) =>
      fetchJson<{
        email: string;
        emailChanged: boolean;
        passwordChanged: boolean;
      }>("/api/owner/profile/credentials", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-profile"] });
    },
  });
}
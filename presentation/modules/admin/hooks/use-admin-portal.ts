"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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

export interface AdminOwnerApplicationItem {
  id: string;
  userId: string;
  fullName: string;
  identityNumber: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
  applicant: {
    id: string;
    email: string;
    role: string;
    status: string;
    profile: { fullName: string; phoneNumber: string | null } | null;
  };
  documents: {
    id: string;
    documentType: "KTP" | "NPWP" | "PROPERTY_DEED" | "OTHER";
    fileUrl: string;
    fileName: string;
  }[];
}

export interface AdminVillaItem {
  id: string;
  slug: string;
  name: string;
  description?: string;
  address: string;
  pricePerNight: number;
  guestCapacity: number;
  bedroomCount: number;
  bathroomCount: number;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  operationalStatus: "ACTIVE" | "INACTIVE";
  createdAt: string;
  owner: {
    id: string;
    email: string;
    profile: { fullName: string; phoneNumber: string | null } | null;
  };
  photos: {
    id: string;
    photoUrl: string;
    isThumbnail: boolean;
  }[];
  documents: VillaLegalDocumentItem[];
  facilitiesCount: number;
  counts: {
    reservations: number;
    surveyRequests: number;
  };
}

export interface AdminReservationItem {
  id: string;
  bookingCode: string;
  checkInDate: string;
  checkOutDate: string;
  guestCount: number;
  subtotal: number;
  totalDiscount: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  villa: {
    id: string;
    name: string;
    slug: string;
    owner: {
      email: string;
      profile: { fullName: string } | null;
    };
  };
  customer: {
    id: string;
    email: string;
    profile: { fullName: string; phoneNumber: string | null } | null;
  };
  payments: {
    id: string;
    paymentMethod: string;
    transactionCode: string;
    amount: number;
    status: string;
    paidAt: string | null;
  }[];
}

export interface AdminUserItem {
  id: string;
  email: string;
  role: "ADMIN" | "OWNER" | "CUSTOMER";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  createdAt: string;
  profile: {
    fullName: string;
    phoneNumber: string | null;
  } | null;
  _count: {
    villas: number;
    reservations: number;
  };
}

export interface AdminVoucherItem {
  id: string;
  code: string;
  name: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  maxDiscount: number | null;
  minTransaction: number;
  quota: number;
  validFrom: string;
  validUntil: string;
  visibility: "PUBLIC" | "PRIVATE";
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  counts: {
    redemptions: number;
    assignments: number;
  };
}

export interface AdminOverviewData {
  summary: {
    totalUsers: number;
    totalOwners: number;
    pendingApplicationsCount: number;
    pendingVillasCount: number;
    approvedVillasCount: number;
    paidReservationsCount: number;
    grossTransactionVolume: number;
  };
  recentApplications: {
    id: string;
    fullName: string;
    identityNumber: string;
    status: string;
    createdAt: string;
    applicant: { email: string };
    documents: { id: string }[];
  }[];
  recentVillas: {
    id: string;
    name: string;
    address: string;
    pricePerNight: number;
    createdAt: string;
    owner: {
      email: string;
      profile: { fullName: string } | null;
    };
  }[];
  recentReservations: AdminReservationItem[];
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
      json?.error?.message || json?.message || "Permintaan Admin gagal diproses."
    );
  }
  return json.data as T;
}

export function useAdminOverview() {
  return useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => fetchJson<AdminOverviewData>("/api/admin/overview"),
  });
}

export function useAdminOwnerApplications() {
  return useQuery({
    queryKey: ["admin-owner-applications"],
    queryFn: () =>
      fetchJson<AdminOwnerApplicationItem[]>("/api/admin/owner-applications"),
  });
}

export function useReviewOwnerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      applicationId,
      decision,
      rejectionReason,
    }: {
      applicationId: string;
      decision: "APPROVED" | "REJECTED";
      rejectionReason?: string;
    }) =>
      fetchJson(`/api/owner-applications/${applicationId}/review`, {
        method: "PATCH",
        body: JSON.stringify({ decision, rejectionReason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-owner-applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
}

export function useAdminVillas() {
  return useQuery({
    queryKey: ["admin-villas"],
    queryFn: () => fetchJson<AdminVillaItem[]>("/api/admin/villas"),
  });
}

export function useModerateVilla() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      villaId,
      decision,
      rejectionReason,
    }: {
      villaId: string;
      decision: "APPROVED" | "REJECTED";
      rejectionReason?: string;
    }) =>
      fetchJson(`/api/villas/${villaId}/moderate`, {
        method: "PATCH",
        body: JSON.stringify({ decision, rejectionReason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-villas"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
}

export function useAdminReservations() {
  return useQuery({
    queryKey: ["admin-reservations"],
    queryFn: () =>
      fetchJson<AdminReservationItem[]>("/api/admin/reservations"),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchJson<AdminUserItem[]>("/api/admin/users"),
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
    }: {
      userId: string;
      status: "ACTIVE" | "SUSPENDED" | "BANNED";
    }) =>
      fetchJson(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
  });
}

export function useAdminVouchers() {
  return useQuery({
    queryKey: ["admin-vouchers"],
    queryFn: () => fetchJson<AdminVoucherItem[]>("/api/admin/vouchers"),
  });
}

export function useCreateAdminVoucher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      fetchJson("/api/admin/vouchers", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vouchers"] });
    },
  });
}

export function useToggleAdminVoucherStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      voucherId,
      status,
    }: {
      voucherId: string;
      status: "ACTIVE" | "INACTIVE";
    }) =>
      fetchJson(`/api/admin/vouchers/${voucherId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-vouchers"] });
    },
  });
}
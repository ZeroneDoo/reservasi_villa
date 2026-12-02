"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/api-client";

export interface CustomerProfileData {
  id: string;
  email: string;
  role: "CUSTOMER" | "OWNER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  createdAt: string;
  profile: {
    fullName: string;
    phoneNumber: string | null;
    gender: "MALE" | "FEMALE" | "OTHER" | null;
    avatar: string | null;
  };
  stats: {
    reservationsCount: number;
    surveysCount: number;
    reviewsCount: number;
  };
  latestOwnerApplication: {
    id: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    createdAt: string;
  } | null;
}

export interface UpdateCustomerProfilePayload {
  fullName: string;
  phoneNumber: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  avatar?: string | null;
}

export interface UpdateCustomerCredentialsPayload {
  currentPassword: string;
  email: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export const customerProfileKeys = {
  all: ["customer-profile"] as const,
  detail: () => [...customerProfileKeys.all, "detail"] as const,
};

export function useCustomerProfile() {
  return useQuery({
    queryKey: customerProfileKeys.detail(),
    queryFn: () => apiFetch<CustomerProfileData>("/api/customer/profile"),
  });
}

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerProfilePayload) =>
      apiFetch<CustomerProfileData["profile"]>("/api/customer/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerProfileKeys.detail(),
      });
    },
  });
}

export function useUploadCustomerAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/customer/profile/avatar", {
        method: "POST",
        body: formData,
      });

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          json?.error?.message ||
            json?.message ||
            "Gagal mengunggah foto profil."
        );
      }

      return json.data as { avatarUrl: string; fileName: string };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerProfileKeys.detail(),
      });
    },
  });
}

export function useRemoveCustomerAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiFetch<{ avatarUrl: null }>("/api/customer/profile/avatar", {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerProfileKeys.detail(),
      });
    },
  });
}

export function useUpdateCustomerCredentials() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateCustomerCredentialsPayload) =>
      apiFetch<{
        email: string;
        emailChanged: boolean;
        passwordChanged: boolean;
      }>("/api/customer/profile/credentials", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: customerProfileKeys.detail(),
      });
    },
  });
}
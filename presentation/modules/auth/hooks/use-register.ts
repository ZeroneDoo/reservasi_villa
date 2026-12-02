"use client";

import { useMutation } from "@tanstack/react-query";
import { RegisteredUserEntity, Gender } from "@/data/models/auth.model";
import { apiFetch } from "@/lib/api/api-client";

export interface RegisterFormPayload {
  fullName: string;
  email: string;
  phoneNumber?: string;
  gender?: Gender;
  password: string;
  confirmPassword: string;
}

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterFormPayload) =>
      apiFetch<RegisteredUserEntity>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });
}
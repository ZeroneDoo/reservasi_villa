"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateVillaDTO } from "@/data/dto/villa.dto";
import { VillaEntity } from "@/data/models/villa.model";
import { apiFetch } from "@/lib/api/api-client";
import { villaKeys } from "../query-keys/villa-keys";

export function useCreateVilla() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateVillaDTO) =>
      apiFetch<VillaEntity>("/api/villas", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: villaKeys.lists() });
    },
  });
}
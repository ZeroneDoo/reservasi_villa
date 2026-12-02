"use client";

import { useQuery } from "@tanstack/react-query";
import { VillaEntity } from "@/data/models/villa.model";
import { apiFetch } from "@/lib/api/api-client";
import { villaKeys } from "../query-keys/villa-keys";

export function useVillaDetail(slug: string) {
  return useQuery({
    queryKey: villaKeys.detail(slug),
    queryFn: () => apiFetch<VillaEntity>(`/api/villas/${encodeURIComponent(slug)}`),
    enabled: Boolean(slug),
  });
}
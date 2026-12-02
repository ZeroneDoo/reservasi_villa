"use client";

import { useQuery } from "@tanstack/react-query";
import { VillaSearchFilterDTO } from "@/data/dto/villa.dto";
import { VillaEntity } from "@/data/models/villa.model";
import { apiFetch } from "@/lib/api/api-client";
import { villaKeys } from "../query-keys/villa-keys";

function buildVillaQueryString(filters?: VillaSearchFilterDTO): string {
  if (!filters) return "";

  const params = new URLSearchParams();
  if (filters.query?.trim()) params.set("query", filters.query.trim());
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.minGuests !== undefined) params.set("minGuests", String(filters.minGuests));
  if (filters.facilityIds && filters.facilityIds.length > 0) {
    params.set("facilityIds", filters.facilityIds.join(","));
  }

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useVillas(filters?: VillaSearchFilterDTO) {
  return useQuery({
    queryKey: villaKeys.list(filters),
    queryFn: () => {
      const qs = buildVillaQueryString(filters);
      return apiFetch<VillaEntity[]>(`/api/villas${qs}`);
    },
  });
}
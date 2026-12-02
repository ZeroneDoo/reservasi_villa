"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { VillaReviewSummary } from "@/data/models/review.model";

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

export function useVillaReviews(slug: string) {
  return useQuery({
    queryKey: ["villa-reviews", slug],
    queryFn: () => fetchJson<VillaReviewSummary>(`/api/villas/${slug}/reviews`),
    enabled: Boolean(slug),
  });
}

export function useSubmitReview(villaSlug?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      reservationId: string;
      rating: number;
      comment: string;
    }) =>
      fetchJson("/api/reviews", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["customer-reservations"] });
      queryClient.invalidateQueries({ queryKey: ["villas"] });
      if (villaSlug) {
        queryClient.invalidateQueries({ queryKey: ["villa-reviews", villaSlug] });
      }
    },
  });
}
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SurveyRequestEntity } from "@/data/models/survey.model";
import { surveyKeys } from "../query-keys/survey-keys";

export interface CreateSurveyInput {
  villaId: string;
  surveyDate: string;
  notes?: string;
}

async function fetchUserSurveys(): Promise<SurveyRequestEntity[]> {
  const res = await fetch("/api/surveys", { cache: "no-store" });
  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.message || "Gagal memuat daftar jadwal survey.");
  }

  return json.data;
}

export function useSurveys() {
  return useQuery({
    queryKey: surveyKeys.lists(),
    queryFn: fetchUserSurveys,
  });
}

export function useCreateSurvey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSurveyInput): Promise<SurveyRequestEntity> => {
      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengajukan jadwal survey.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: surveyKeys.all });
    },
  });
}

export function useCancelSurvey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (surveyId: string): Promise<SurveyRequestEntity> => {
      const res = await fetch(`/api/surveys/${encodeURIComponent(surveyId)}/cancel`, {
        method: "PATCH",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal membatalkan jadwal survey.");
      }

      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: surveyKeys.all });
    },
  });
}
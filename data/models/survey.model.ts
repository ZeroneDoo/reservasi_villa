// data/models/survey.model.ts
export type SurveyStatus = "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED";

export interface SurveyVillaSummary {
  id: string;
  name: string;
  slug: string;
  address: string;
  imageUrl: string | null;
}

export interface SurveyRequestEntity {
  id: string;
  userId: string;
  villaId: string;
  surveyDate: Date;
  startTime: string;
  endTime: string;
  notes: string | null;
  status: SurveyStatus;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  villa?: SurveyVillaSummary;
}

// data/dto/survey.dto.ts
export interface CreateSurveyRequestDTO {
  userId: string;
  villaId: string;
  surveyDate: string; // Format YYYY-MM-DD
  startTime: string;  // Format HH:mm
  endTime: string;    // Format HH:mm
  notes?: string;
}

export interface ReviewSurveyRequestDTO {
  surveyId: string;
  ownerId: string;
  decision: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}
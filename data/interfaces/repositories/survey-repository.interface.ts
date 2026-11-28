import { SurveyRequestEntity } from "@/data/models/survey.model";

export interface ISurveyRepository {
  findById(id: string): Promise<(SurveyRequestEntity & { villaOwnerId: string }) | null>;
  findByUserId(userId: string): Promise<SurveyRequestEntity[]>;
  findByVillaId(villaId: string): Promise<SurveyRequestEntity[]>;
  hasApprovedSurveyOnDate(villaId: string, surveyDate: Date): Promise<boolean>;
  create(data: {
    userId: string;
    villaId: string;
    surveyDate: Date;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<SurveyRequestEntity>;
  approveWithLock(surveyId: string, villaId: string, surveyDate: Date): Promise<SurveyRequestEntity>;
  reject(surveyId: string, reason: string): Promise<SurveyRequestEntity>;
  cancelByUser(surveyId: string): Promise<SurveyRequestEntity>;
}
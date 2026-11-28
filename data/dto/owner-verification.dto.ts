import { OwnerDocumentType } from "../models/owner-verification.model";

export interface SubmitOwnerApplicationDTO {
  userId: string;
  fullName: string;
  identityNumber: string;
  documents: {
    documentType: OwnerDocumentType;
    fileUrl: string;
    fileName: string;
  }[];
}

export interface ReviewOwnerApplicationDTO {
  applicationId: string;
  adminId: string;
  decision: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}
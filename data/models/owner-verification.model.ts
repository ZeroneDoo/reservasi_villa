export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type OwnerDocumentType = "KTP" | "NPWP" | "PROPERTY_DEED" | "OTHER";

export interface OwnerDocumentEntity {
  id: string;
  applicationId: string;
  documentType: OwnerDocumentType;
  fileUrl: string;
  fileName: string;
  createdAt: Date;
}

export interface OwnerApplicationEntity {
  id: string;
  userId: string;
  fullName: string;
  identityNumber: string;
  status: ApplicationStatus;
  rejectionReason: string | null;
  verifiedBy: string | null;
  verifiedAt: Date | null;
  createdAt: Date;
  documents: OwnerDocumentEntity[];
}
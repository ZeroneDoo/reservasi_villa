export type VillaVerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type VillaOperationalStatus = "ACTIVE" | "INACTIVE";
export type VillaDocumentType =
  | "AKTA_JUAL_BELI"
  | "SHM"
  | "IMB_PBG"
  | "SURAT_KUASA"
  | "OTHER";

export interface VillaOwnerSummary {
  id: string;
  fullName: string;
  avatar: string | null;
}

export interface VillaPhotoEntity {
  id: string;
  photoUrl: string;
  caption: string | null;
  isThumbnail: boolean;
  sortOrder: number;
}

export interface VillaDocumentEntity {
  id: string;
  documentType: VillaDocumentType;
  documentNumber: string | null;
  fileUrl: string;
  fileName: string;
  createdAt: Date;
}

export interface VillaFacilityEntity {
  facilityId: string;
  name: string;
  icon: string | null;
  notes: string | null;
}

export interface VillaEntity {
  id: string;
  ownerId: string;
  owner?: VillaOwnerSummary;
  slug: string;
  name: string;
  description: string;
  address: string;
  pricePerNight: number;
  guestCapacity: number;
  bedroomCount: number;
  bathroomCount: number;
  latitude: number | null;
  longitude: number | null;
  checkInTime: string;
  checkOutTime: string;
  cancellationDeadlineDays: number;
  verificationStatus: VillaVerificationStatus;
  rejectionReason: string | null;
  operationalStatus: VillaOperationalStatus;
  photos: VillaPhotoEntity[];
  documents: VillaDocumentEntity[];
  facilities: VillaFacilityEntity[];
  averageRating?: number | null;
  reviewCount?: number;
  createdAt: Date;
  updatedAt: Date;
}
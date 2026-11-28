export type VillaVerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type VillaOperationalStatus = "ACTIVE" | "INACTIVE";

export interface VillaPhotoEntity {
  id: string;
  photoUrl: string;
  caption: string | null;
  isThumbnail: boolean;
  sortOrder: number;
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
  cancellationDeadlineDays: number;
  verificationStatus: VillaVerificationStatus;
  rejectionReason: string | null;
  operationalStatus: VillaOperationalStatus;
  photos: VillaPhotoEntity[];
  facilities: VillaFacilityEntity[];
  createdAt: Date;
  updatedAt: Date;
}
export interface CreateVillaDTO {
  ownerId: string;
  name: string;
  description: string;
  address: string;
  pricePerNight: number;
  guestCapacity: number;
  bedroomCount: number;
  bathroomCount: number;
  latitude?: number;
  longitude?: number;
  cancellationDeadlineDays: number;
  photos: {
    photoUrl: string;
    caption?: string;
    isThumbnail: boolean;
    sortOrder: number;
  }[];
  facilities: {
    facilityId: string;
    notes?: string;
  }[];
}

export interface VillaSearchFilterDTO {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  minGuests?: number;
  facilityIds?: string[];
}
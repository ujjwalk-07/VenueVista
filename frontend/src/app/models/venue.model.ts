export interface Section {
  id: number;
  name: string;
  category: 'VIP' | 'ORCHESTRA' | 'MEZZANINE' | 'BALCONY' | 'GENERAL_ADMISSION' | 'PRESS_MEDIA' | string;
  tierLevel: number;
  basePrice: number;
  colorCode: string;
  rowCount: number;
  seatsPerRow: number;
}

export interface Venue {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  venueType: string;
  totalCapacity: number;
  stageType: string;
  description: string;
  imageUrl: string;
  facilities: string;
  sections?: Section[];
}

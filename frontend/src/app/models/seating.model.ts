export interface Seat {
  id: number;
  rowLabel: string;
  seatNumber: number;
  seatType: 'VIP' | 'STANDARD' | 'ACCESSIBLE' | 'MEDIA_PRESS' | string;
  status: 'AVAILABLE' | 'RESERVED' | 'BOOKED' | 'BLOCKED' | string;
  priceMultiplier: number;
  calculatedPrice: number;
}

export interface SectionWithSeats {
  id: number;
  name: string;
  category: string;
  tierLevel: number;
  basePrice: number;
  colorCode: string;
  rowCount: number;
  seatsPerRow: number;
  seats: Seat[];
}

export interface SeatingChart {
  venueId: number;
  venueName: string;
  stageType: string;
  totalCapacity: number;
  eventId: number;
  eventTitle: string;
  baseTicketPrice: number;
  sections: SectionWithSeats[];
}

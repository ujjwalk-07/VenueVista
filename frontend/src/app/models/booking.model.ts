export interface TicketItem {
  id?: number;
  ticketNumber: string;
  sectionName: string;
  rowLabel: string;
  seatNumber: number;
  tier: string;
  price: number;
  barcode: string;
  isCheckedIn: boolean;
  specialAccess: string;
}

export interface BookingRequestPayload {
  eventId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: string;
  seatIds: number[];
  vipAddon: boolean;
}

export interface BookingConfirmation {
  bookingReference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventTitle: string;
  performer: string;
  venueName: string;
  eventDate: string;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  bookingDate: string;
  qrCodeData: string;
  tickets: TicketItem[];
}

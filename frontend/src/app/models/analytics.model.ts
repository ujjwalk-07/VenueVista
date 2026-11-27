export interface EventPerformance {
  eventId: number;
  eventTitle: string;
  performer: string;
  venueName: string;
  grossRevenue: number;
  ticketsSold: number;
  occupancyPercentage: number;
}

export interface DailySales {
  date: string;
  revenue: number;
  ticketsCount: number;
}

export interface AnalyticsSummary {
  totalGrossRevenue: number;
  totalTicketsSold: number;
  totalAvailableCapacity: number;
  overallOccupancyPercentage: number;
  activeEventsCount: number;
  totalVenuesCount: number;
  revenueByGenre: { [genre: string]: number };
  salesByTier: { [tier: string]: number };
  topGrossingEvents: EventPerformance[];
  recentSalesTrend: DailySales[];
}

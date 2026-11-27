package com.venuevista.dto;

import java.util.List;
import java.util.Map;

public class AnalyticsSummaryDto {
    private Double totalGrossRevenue;
    private Long totalTicketsSold;
    private Long totalAvailableCapacity;
    private Double overallOccupancyPercentage;
    private Integer activeEventsCount;
    private Integer totalVenuesCount;
    private Map<String, Double> revenueByGenre;
    private Map<String, Long> salesByTier;
    private List<EventPerformanceDto> topGrossingEvents;
    private List<DailySalesDto> recentSalesTrend;

    public AnalyticsSummaryDto() {}

    public static class EventPerformanceDto {
        private Long eventId;
        private String eventTitle;
        private String performer;
        private String venueName;
        private Double grossRevenue;
        private Long ticketsSold;
        private Double occupancyPercentage;

        public EventPerformanceDto() {}

        public EventPerformanceDto(Long eventId, String eventTitle, String performer, String venueName, 
                                   Double grossRevenue, Long ticketsSold, Double occupancyPercentage) {
            this.eventId = eventId;
            this.eventTitle = eventTitle;
            this.performer = performer;
            this.venueName = venueName;
            this.grossRevenue = grossRevenue;
            this.ticketsSold = ticketsSold;
            this.occupancyPercentage = occupancyPercentage;
        }

        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }
        public String getEventTitle() { return eventTitle; }
        public void setEventTitle(String eventTitle) { this.eventTitle = eventTitle; }
        public String getPerformer() { return performer; }
        public void setPerformer(String performer) { this.performer = performer; }
        public String getVenueName() { return venueName; }
        public void setVenueName(String venueName) { this.venueName = venueName; }
        public Double getGrossRevenue() { return grossRevenue; }
        public void setGrossRevenue(Double grossRevenue) { this.grossRevenue = grossRevenue; }
        public Long getTicketsSold() { return ticketsSold; }
        public void setTicketsSold(Long ticketsSold) { this.ticketsSold = ticketsSold; }
        public Double getOccupancyPercentage() { return occupancyPercentage; }
        public void setOccupancyPercentage(Double occupancyPercentage) { this.occupancyPercentage = occupancyPercentage; }
    }

    public static class DailySalesDto {
        private String date;
        private Double revenue;
        private Long ticketsCount;

        public DailySalesDto() {}
        public DailySalesDto(String date, Double revenue, Long ticketsCount) {
            this.date = date;
            this.revenue = revenue;
            this.ticketsCount = ticketsCount;
        }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public Double getRevenue() { return revenue; }
        public void setRevenue(Double revenue) { this.revenue = revenue; }
        public Long getTicketsCount() { return ticketsCount; }
        public void setTicketsCount(Long ticketsCount) { this.ticketsCount = ticketsCount; }
    }

    public Double getTotalGrossRevenue() { return totalGrossRevenue; }
    public void setTotalGrossRevenue(Double totalGrossRevenue) { this.totalGrossRevenue = totalGrossRevenue; }
    public Long getTotalTicketsSold() { return totalTicketsSold; }
    public void setTotalTicketsSold(Long totalTicketsSold) { this.totalTicketsSold = totalTicketsSold; }
    public Long getTotalAvailableCapacity() { return totalAvailableCapacity; }
    public void setTotalAvailableCapacity(Long totalAvailableCapacity) { this.totalAvailableCapacity = totalAvailableCapacity; }
    public Double getOverallOccupancyPercentage() { return overallOccupancyPercentage; }
    public void setOverallOccupancyPercentage(Double overallOccupancyPercentage) { this.overallOccupancyPercentage = overallOccupancyPercentage; }
    public Integer getActiveEventsCount() { return activeEventsCount; }
    public void setActiveEventsCount(Integer activeEventsCount) { this.activeEventsCount = activeEventsCount; }
    public Integer getTotalVenuesCount() { return totalVenuesCount; }
    public void setTotalVenuesCount(Integer totalVenuesCount) { this.totalVenuesCount = totalVenuesCount; }
    public Map<String, Double> getRevenueByGenre() { return revenueByGenre; }
    public void setRevenueByGenre(Map<String, Double> revenueByGenre) { this.revenueByGenre = revenueByGenre; }
    public Map<String, Long> getSalesByTier() { return salesByTier; }
    public void setSalesByTier(Map<String, Long> salesByTier) { this.salesByTier = salesByTier; }
    public List<EventPerformanceDto> getTopGrossingEvents() { return topGrossingEvents; }
    public void setTopGrossingEvents(List<EventPerformanceDto> topGrossingEvents) { this.topGrossingEvents = topGrossingEvents; }
    public List<DailySalesDto> getRecentSalesTrend() { return recentSalesTrend; }
    public void setRecentSalesTrend(List<DailySalesDto> recentSalesTrend) { this.recentSalesTrend = recentSalesTrend; }
}

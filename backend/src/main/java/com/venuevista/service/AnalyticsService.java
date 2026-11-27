package com.venuevista.service;

import com.venuevista.dto.AnalyticsSummaryDto;
import com.venuevista.model.Booking;
import com.venuevista.model.Event;
import com.venuevista.model.Ticket;
import com.venuevista.model.Venue;
import com.venuevista.repository.BookingRepository;
import com.venuevista.repository.EventRepository;
import com.venuevista.repository.TicketRepository;
import com.venuevista.repository.VenueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;

    public AnalyticsService(BookingRepository bookingRepository, TicketRepository ticketRepository,
                            EventRepository eventRepository, VenueRepository venueRepository) {
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
    }

    public AnalyticsSummaryDto getAnalyticsSummary() {
        List<Booking> bookings = bookingRepository.findAll();
        List<Ticket> tickets = ticketRepository.findAll();
        List<Event> events = eventRepository.findAll();
        List<Venue> venues = venueRepository.findAll();

        AnalyticsSummaryDto summary = new AnalyticsSummaryDto();

        // Total Gross Revenue
        double totalRevenue = bookings.stream()
                .filter(b -> "PAID".equalsIgnoreCase(b.getPaymentStatus()))
                .mapToDouble(Booking::getTotalAmount)
                .sum();
        summary.setTotalGrossRevenue(Math.round(totalRevenue * 100.0) / 100.0);

        // Tickets Sold
        long totalTicketsSold = tickets.size();
        summary.setTotalTicketsSold(totalTicketsSold);

        // Total Capacity across all active events' venues
        long totalCapacity = events.stream()
                .mapToLong(e -> e.getVenue() != null ? e.getVenue().getTotalCapacity() : 0L)
                .sum();
        summary.setTotalAvailableCapacity(totalCapacity);

        // Overall Occupancy Rate
        double occupancy = totalCapacity > 0 ? (totalTicketsSold * 100.0) / totalCapacity : 0.0;
        summary.setOverallOccupancyPercentage(Math.round(occupancy * 10.0) / 10.0);

        summary.setActiveEventsCount(events.size());
        summary.setTotalVenuesCount(venues.size());

        // Revenue by Genre
        Map<String, Double> revenueByGenre = new HashMap<>();
        for (Booking b : bookings) {
            if ("PAID".equalsIgnoreCase(b.getPaymentStatus()) && b.getEvent() != null) {
                String genre = b.getEvent().getGenre() != null ? b.getEvent().getGenre() : "OTHER";
                revenueByGenre.put(genre, revenueByGenre.getOrDefault(genre, 0.0) + b.getTotalAmount());
            }
        }
        // Round values
        revenueByGenre.replaceAll((k, v) -> Math.round(v * 100.0) / 100.0);
        summary.setRevenueByGenre(revenueByGenre);

        // Sales by Tier
        Map<String, Long> salesByTier = tickets.stream()
                .collect(Collectors.groupingBy(
                        t -> t.getTier() != null ? t.getTier() : "STANDARD",
                        Collectors.counting()
                ));
        summary.setSalesByTier(salesByTier);

        // Top Grossing Events
        List<AnalyticsSummaryDto.EventPerformanceDto> topEvents = new ArrayList<>();
        for (Event event : events) {
            List<Ticket> evtTickets = ticketRepository.findByEventId(event.getId());
            double evtRevenue = evtTickets.stream().mapToDouble(Ticket::getPrice).sum();
            long evtCapacity = event.getVenue() != null ? event.getVenue().getTotalCapacity() : 1;
            double evtOccupancy = (evtTickets.size() * 100.0) / Math.max(1, evtCapacity);

            topEvents.add(new AnalyticsSummaryDto.EventPerformanceDto(
                    event.getId(),
                    event.getTitle(),
                    event.getPerformer(),
                    event.getVenue() != null ? event.getVenue().getName() : "N/A",
                    Math.round(evtRevenue * 100.0) / 100.0,
                    (long) evtTickets.size(),
                    Math.round(evtOccupancy * 10.0) / 10.0
            ));
        }
        topEvents.sort((a, b) -> Double.compare(b.getGrossRevenue(), a.getGrossRevenue()));
        summary.setTopGrossingEvents(topEvents);

        // Daily Sales Trends
        DateTimeFormatter df = DateTimeFormatter.ofPattern("MMM dd");
        Map<String, double[]> dailyMap = new LinkedHashMap<>();
        for (Booking b : bookings) {
            String dayKey = b.getBookingDate().format(df);
            double[] agg = dailyMap.computeIfAbsent(dayKey, k -> new double[2]); // [0]=revenue, [1]=count
            agg[0] += b.getTotalAmount();
            agg[1] += b.getTickets().size();
        }

        List<AnalyticsSummaryDto.DailySalesDto> trends = new ArrayList<>();
        dailyMap.forEach((day, vals) -> trends.add(new AnalyticsSummaryDto.DailySalesDto(
                day,
                Math.round(vals[0] * 100.0) / 100.0,
                (long) vals[1]
        )));
        summary.setRecentSalesTrend(trends);

        return summary;
    }
}

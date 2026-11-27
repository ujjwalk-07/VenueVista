package com.venuevista.service;

import com.venuevista.dto.SeatDto;
import com.venuevista.dto.SeatingChartDto;
import com.venuevista.dto.SectionDto;
import com.venuevista.model.*;
import com.venuevista.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class SeatingChartService {

    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;
    private final SectionRepository sectionRepository;
    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;

    public SeatingChartService(EventRepository eventRepository, VenueRepository venueRepository,
                               SectionRepository sectionRepository, SeatRepository seatRepository,
                               TicketRepository ticketRepository) {
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
        this.sectionRepository = sectionRepository;
        this.seatRepository = seatRepository;
        this.ticketRepository = ticketRepository;
    }

    public SeatingChartDto getSeatingChartForEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found with ID: " + eventId));
        Venue venue = event.getVenue();

        // Get booked seat IDs for this event
        List<Ticket> bookedTickets = ticketRepository.findByEventId(eventId);
        Set<Long> bookedSeatIds = bookedTickets.stream()
                .map(t -> t.getSeat().getId())
                .collect(Collectors.toSet());

        List<Section> sections = sectionRepository.findByVenueIdOrderByTierLevelAsc(venue.getId());

        SeatingChartDto chartDto = new SeatingChartDto();
        chartDto.setVenueId(venue.getId());
        chartDto.setVenueName(venue.getName());
        chartDto.setStageType(venue.getStageType());
        chartDto.setTotalCapacity(venue.getTotalCapacity());
        chartDto.setEventId(event.getId());
        chartDto.setEventTitle(event.getTitle());
        chartDto.setBaseTicketPrice(event.getBaseTicketPrice());

        List<SectionDto> sectionDtos = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (Section section : sections) {
            SectionDto sDto = new SectionDto();
            sDto.setId(section.getId());
            sDto.setName(section.getName());
            sDto.setCategory(section.getCategory());
            sDto.setTierLevel(section.getTierLevel());
            sDto.setBasePrice(section.getBasePrice());
            sDto.setColorCode(section.getColorCode());
            sDto.setRowCount(section.getRowCount());
            sDto.setSeatsPerRow(section.getSeatsPerRow());

            List<Seat> seats = seatRepository.findBySectionId(section.getId());
            List<SeatDto> seatDtos = new ArrayList<>();

            for (Seat seat : seats) {
                SeatDto seatDto = new SeatDto();
                seatDto.setId(seat.getId());
                seatDto.setRowLabel(seat.getRowLabel());
                seatDto.setSeatNumber(seat.getSeatNumber());
                seatDto.setSeatType(seat.getSeatType());
                seatDto.setPriceMultiplier(seat.getPriceMultiplier());

                // Determine dynamic status
                if (bookedSeatIds.contains(seat.getId())) {
                    seatDto.setStatus("BOOKED");
                } else if (seat.getReservedUntil() != null && seat.getReservedUntil().isAfter(now)) {
                    seatDto.setStatus("RESERVED");
                } else {
                    seatDto.setStatus("AVAILABLE");
                }

                // Calculate price based on section tier and seat multiplier
                double calcPrice = Math.round(section.getBasePrice() * seat.getPriceMultiplier() * 100.0) / 100.0;
                seatDto.setCalculatedPrice(calcPrice);

                seatDtos.add(seatDto);
            }
            sDto.setSeats(seatDtos);
            sectionDtos.add(sDto);
        }

        chartDto.setSections(sectionDtos);
        return chartDto;
    }

    public boolean lockSeats(List<Long> seatIds, int durationSeconds) {
        LocalDateTime lockExpiry = LocalDateTime.now().plusSeconds(durationSeconds);
        for (Long seatId : seatIds) {
            Optional<Seat> optSeat = seatRepository.findById(seatId);
            if (optSeat.isPresent()) {
                Seat seat = optSeat.get();
                seat.setStatus("RESERVED");
                seat.setReservedUntil(lockExpiry);
                seatRepository.save(seat);
            }
        }
        return true;
    }

    public void releaseSeats(List<Long> seatIds) {
        for (Long seatId : seatIds) {
            Optional<Seat> optSeat = seatRepository.findById(seatId);
            if (optSeat.isPresent()) {
                Seat seat = optSeat.get();
                seat.setStatus("AVAILABLE");
                seat.setReservedUntil(null);
                seatRepository.save(seat);
            }
        }
    }
}

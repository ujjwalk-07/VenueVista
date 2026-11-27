package com.venuevista.service;

import com.venuevista.dto.BookingRequest;
import com.venuevista.dto.BookingResponse;
import com.venuevista.dto.TicketDto;
import com.venuevista.model.*;
import com.venuevista.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final EventRepository eventRepository;
    private final SeatRepository seatRepository;

    public BookingService(BookingRepository bookingRepository, TicketRepository ticketRepository,
                          EventRepository eventRepository, SeatRepository seatRepository) {
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
        this.eventRepository = eventRepository;
        this.seatRepository = seatRepository;
    }

    public BookingResponse createBooking(BookingRequest request) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new IllegalArgumentException("Event not found with ID: " + request.getEventId()));

        if (request.getSeatIds() == null || request.getSeatIds().isEmpty()) {
            throw new IllegalArgumentException("At least one seat must be selected for booking.");
        }

        // Check if any seat is already booked for this event
        List<Ticket> existingTickets = ticketRepository.findByEventId(event.getId());
        Set<Long> alreadyBookedSeatIds = existingTickets.stream()
                .map(t -> t.getSeat().getId())
                .collect(Collectors.toSet());

        for (Long seatId : request.getSeatIds()) {
            if (alreadyBookedSeatIds.contains(seatId)) {
                throw new IllegalStateException("Seat ID " + seatId + " is already booked for this event.");
            }
        }

        List<Seat> selectedSeats = seatRepository.findAllById(request.getSeatIds());
        if (selectedSeats.size() != request.getSeatIds().size()) {
            throw new IllegalArgumentException("One or more seat IDs could not be found.");
        }

        // Generate Booking Reference
        String bookingRef = "VV-" + System.currentTimeMillis() % 1000000 + "-" + (1000 + new Random().nextInt(9000));

        double totalAmount = 0.0;
        List<Ticket> tickets = new ArrayList<>();
        List<TicketDto> ticketDtos = new ArrayList<>();

        Booking booking = new Booking();
        booking.setBookingReference(bookingRef);
        booking.setCustomerName(request.getCustomerName());
        booking.setCustomerEmail(request.getCustomerEmail());
        booking.setCustomerPhone(request.getCustomerPhone());
        booking.setEvent(event);
        booking.setBookingDate(LocalDateTime.now());
        booking.setPaymentStatus("PAID");
        booking.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CREDIT_CARD");

        // QR Code Data
        String qrPayload = "VENUEVISTA|REF:" + bookingRef + "|EVT:" + event.getId() + "|CUST:" + request.getCustomerEmail();
        booking.setQrCodeData(qrPayload);

        for (Seat seat : selectedSeats) {
            double seatPrice = Math.round(seat.getSection().getBasePrice() * seat.getPriceMultiplier() * 100.0) / 100.0;
            if (Boolean.TRUE.equals(request.getVipAddon())) {
                seatPrice += 50.0; // VIP Experience add-on
            }
            totalAmount += seatPrice;

            String ticketNum = "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String barcode = "BAR-" + System.currentTimeMillis() + "-" + seat.getId();
            String specialAccess = Boolean.TRUE.equals(request.getVipAddon()) ? "VIP Lounge + FastTrack Entry" : "Standard Entry";

            Ticket ticket = new Ticket(booking, event, seat, ticketNum, seat.getSeatType(), seatPrice, barcode, specialAccess);
            tickets.add(ticket);

            // Update seat status
            seat.setStatus("BOOKED");
            seat.setReservedUntil(null);
            seatRepository.save(seat);

            TicketDto tDto = new TicketDto(
                    null,
                    ticketNum,
                    seat.getSection().getName(),
                    seat.getRowLabel(),
                    seat.getSeatNumber(),
                    seat.getSeatType(),
                    seatPrice,
                    barcode,
                    false,
                    specialAccess
            );
            ticketDtos.add(tDto);
        }

        booking.setTotalAmount(Math.round(totalAmount * 100.0) / 100.0);
        booking.setTickets(tickets);

        Booking savedBooking = bookingRepository.save(booking);

        BookingResponse response = new BookingResponse();
        response.setBookingReference(savedBooking.getBookingReference());
        response.setCustomerName(savedBooking.getCustomerName());
        response.setCustomerEmail(savedBooking.getCustomerEmail());
        response.setCustomerPhone(savedBooking.getCustomerPhone());
        response.setEventTitle(event.getTitle());
        response.setPerformer(event.getPerformer());
        response.setVenueName(event.getVenue().getName());
        response.setEventDate(event.getEventDate());
        response.setTotalAmount(savedBooking.getTotalAmount());
        response.setPaymentStatus(savedBooking.getPaymentStatus());
        response.setPaymentMethod(savedBooking.getPaymentMethod());
        response.setBookingDate(savedBooking.getBookingDate());
        response.setQrCodeData(savedBooking.getQrCodeData());
        response.setTickets(ticketDtos);

        return response;
    }

    public Optional<BookingResponse> getBookingByReference(String reference) {
        return bookingRepository.findByBookingReference(reference)
                .map(this::mapToResponse);
    }

    public List<BookingResponse> getBookingsByEmail(String email) {
        return bookingRepository.findByCustomerEmailIgnoreCase(email).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public boolean checkInTicket(String barcode) {
        Optional<Ticket> ticketOpt = ticketRepository.findByBarcode(barcode);
        if (ticketOpt.isPresent()) {
            Ticket ticket = ticketOpt.get();
            ticket.setIsCheckedIn(true);
            ticket.setCheckInTime(LocalDateTime.now());
            ticketRepository.save(ticket);
            return true;
        }
        return false;
    }

    private BookingResponse mapToResponse(Booking b) {
        BookingResponse r = new BookingResponse();
        r.setBookingReference(b.getBookingReference());
        r.setCustomerName(b.getCustomerName());
        r.setCustomerEmail(b.getCustomerEmail());
        r.setCustomerPhone(b.getCustomerPhone());
        r.setEventTitle(b.getEvent().getTitle());
        r.setPerformer(b.getEvent().getPerformer());
        r.setVenueName(b.getEvent().getVenue().getName());
        r.setEventDate(b.getEvent().getEventDate());
        r.setTotalAmount(b.getTotalAmount());
        r.setPaymentStatus(b.getPaymentStatus());
        r.setPaymentMethod(b.getPaymentMethod());
        r.setBookingDate(b.getBookingDate());
        r.setQrCodeData(b.getQrCodeData());

        List<TicketDto> dtos = b.getTickets().stream().map(t -> new TicketDto(
                t.getId(),
                t.getTicketNumber(),
                t.getSeat().getSection().getName(),
                t.getSeat().getRowLabel(),
                t.getSeat().getSeatNumber(),
                t.getTier(),
                t.getPrice(),
                t.getBarcode(),
                t.getIsCheckedIn(),
                t.getSpecialAccess()
        )).collect(Collectors.toList());

        r.setTickets(dtos);
        return r;
    }
}

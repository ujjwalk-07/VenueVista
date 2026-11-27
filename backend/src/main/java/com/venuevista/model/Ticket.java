package com.venuevista.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tickets")
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    @JsonIgnoreProperties("tickets")
    private Booking booking;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seat_id", nullable = false)
    private Seat seat;

    @Column(nullable = false, unique = true, length = 60)
    private String ticketNumber;

    @Column(nullable = false, length = 30)
    private String tier; // VIP, PREMIUM, STANDARD, PRESS

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false, length = 80)
    private String barcode;

    @Column(nullable = false)
    private Boolean isCheckedIn = false;

    private LocalDateTime checkInTime;

    @Column(length = 200)
    private String specialAccess;

    public Ticket() {
    }

    public Ticket(Booking booking, Event event, Seat seat, String ticketNumber, String tier, 
                  Double price, String barcode, String specialAccess) {
        this.booking = booking;
        this.event = event;
        this.seat = seat;
        this.ticketNumber = ticketNumber;
        this.tier = tier;
        this.price = price;
        this.barcode = barcode;
        this.specialAccess = specialAccess;
        this.isCheckedIn = false;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Booking getBooking() {
        return booking;
    }

    public void setBooking(Booking booking) {
        this.booking = booking;
    }

    public Event getEvent() {
        return event;
    }

    public void setEvent(Event event) {
        this.event = event;
    }

    public Seat getSeat() {
        return seat;
    }

    public void setSeat(Seat seat) {
        this.seat = seat;
    }

    public String getTicketNumber() {
        return ticketNumber;
    }

    public void setTicketNumber(String ticketNumber) {
        this.ticketNumber = ticketNumber;
    }

    public String getTier() {
        return tier;
    }

    public void setTier(String tier) {
        this.tier = tier;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public Boolean getIsCheckedIn() {
        return isCheckedIn;
    }

    public void setIsCheckedIn(Boolean isCheckedIn) {
        this.isCheckedIn = isCheckedIn;
    }

    public LocalDateTime getCheckInTime() {
        return checkInTime;
    }

    public void setCheckInTime(LocalDateTime checkInTime) {
        this.checkInTime = checkInTime;
    }

    public String getSpecialAccess() {
        return specialAccess;
    }

    public void setSpecialAccess(String specialAccess) {
        this.specialAccess = specialAccess;
    }
}

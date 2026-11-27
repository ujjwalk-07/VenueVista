package com.venuevista.controller;

import com.venuevista.dto.BookingRequest;
import com.venuevista.dto.BookingResponse;
import com.venuevista.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.createBooking(request));
    }

    @GetMapping("/{reference}")
    public ResponseEntity<BookingResponse> getBookingByReference(@PathVariable String reference) {
        return bookingService.getBookingByReference(reference)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/customer")
    public ResponseEntity<List<BookingResponse>> getBookingsByEmail(@RequestParam String email) {
        return ResponseEntity.ok(bookingService.getBookingsByEmail(email));
    }

    @PostMapping("/check-in")
    public ResponseEntity<Map<String, Object>> checkInTicket(@RequestBody Map<String, String> payload) {
        String barcode = payload.get("barcode");
        if (barcode == null || barcode.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Barcode is required"));
        }
        boolean success = bookingService.checkInTicket(barcode);
        if (success) {
            return ResponseEntity.ok(Map.of("success", true, "message", "Ticket successfully verified and checked in!"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Invalid ticket barcode"));
        }
    }
}

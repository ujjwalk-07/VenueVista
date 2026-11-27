package com.venuevista.controller;

import com.venuevista.dto.SeatingChartDto;
import com.venuevista.service.SeatingChartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/seating")
@CrossOrigin(origins = "*")
public class SeatingController {

    private final SeatingChartService seatingChartService;

    public SeatingController(SeatingChartService seatingChartService) {
        this.seatingChartService = seatingChartService;
    }

    @GetMapping("/events/{eventId}")
    public ResponseEntity<SeatingChartDto> getSeatingChartForEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(seatingChartService.getSeatingChartForEvent(eventId));
    }

    @PostMapping("/lock")
    public ResponseEntity<Map<String, Object>> lockSeats(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Number> seatNumbers = (List<Number>) payload.get("seatIds");
        int duration = payload.containsKey("durationSeconds") ? ((Number) payload.get("durationSeconds")).intValue() : 300;

        List<Long> seatIds = seatNumbers.stream().map(Number::longValue).toList();
        boolean locked = seatingChartService.lockSeats(seatIds, duration);
        return ResponseEntity.ok(Map.of("success", locked, "message", "Seats reserved for " + duration + " seconds"));
    }

    @PostMapping("/release")
    public ResponseEntity<Map<String, Object>> releaseSeats(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Number> seatNumbers = (List<Number>) payload.get("seatIds");
        List<Long> seatIds = seatNumbers.stream().map(Number::longValue).toList();
        seatingChartService.releaseSeats(seatIds);
        return ResponseEntity.ok(Map.of("success", true, "message", "Seats released successfully"));
    }
}

package com.venuevista.repository;

import com.venuevista.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketNumber(String ticketNumber);
    Optional<Ticket> findByBarcode(String barcode);
    List<Ticket> findByBookingId(Long bookingId);
    List<Ticket> findByEventId(Long eventId);

    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.event.id = :eventId")
    Long countTicketsByEventId(@Param("eventId") Long eventId);

    @Query("SELECT SUM(t.price) FROM Ticket t WHERE t.event.id = :eventId")
    Double sumRevenueByEventId(@Param("eventId") Long eventId);
}

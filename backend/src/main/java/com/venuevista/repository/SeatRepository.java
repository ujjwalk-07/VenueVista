package com.venuevista.repository;

import com.venuevista.model.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findBySectionId(Long sectionId);

    @Query("SELECT s FROM Seat s WHERE s.section.venue.id = :venueId")
    List<Seat> findByVenueId(@Param("venueId") Long venueId);

    @Query("SELECT s FROM Seat s WHERE s.section.venue.id = :venueId AND s.status = :status")
    List<Seat> findByVenueIdAndStatus(@Param("venueId") Long venueId, @Param("status") String status);
}

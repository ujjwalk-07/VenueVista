package com.venuevista.repository;

import com.venuevista.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByGenreIgnoreCase(String genre);
    List<Event> findByStatusIgnoreCase(String status);
    List<Event> findByVenueId(Long venueId);
}

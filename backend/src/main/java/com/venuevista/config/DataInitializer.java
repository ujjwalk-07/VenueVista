package com.venuevista.config;

import com.venuevista.model.*;
import com.venuevista.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private final VenueRepository venueRepository;
    private final SectionRepository sectionRepository;
    private final SeatRepository seatRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;

    public DataInitializer(VenueRepository venueRepository, SectionRepository sectionRepository,
                           SeatRepository seatRepository, EventRepository eventRepository,
                           BookingRepository bookingRepository, TicketRepository ticketRepository) {
        this.venueRepository = venueRepository;
        this.sectionRepository = sectionRepository;
        this.seatRepository = seatRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
    }

    @Override
    public void run(String... args) {
        if (venueRepository.count() > 0) {
            return; // Data already exists
        }

        System.out.println("Initializing VenueVista Media & Entertainment sample data...");

        // 1. Create Venues
        Venue arena = new Venue(
                "Starlight Grand Amphitheatre",
                "100 Sunset Boulevard",
                "Los Angeles",
                "CA",
                "90028",
                "AMPHITHEATRE",
                120, // compact layout for visual chart demonstration
                "THRUST_STAGE",
                "Iconic open-air modern amphitheatre designed for stadium tours, acoustic symphonies, and film galas with 360-degree acoustic shell.",
                "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1000&q=80",
                "VIP Skybox, Backstage Lounge, Dolby Atmos Surround, Press Gallery, Wheelchair Ramps"
        );

        Venue theater = new Venue(
                "Metropolis Broadway Center",
                "742 Broadway Avenue",
                "New York",
                "NY",
                "10003",
                "THEATER",
                100,
                "PROSCENIUM",
                "Historic Broadway auditorium featuring gilded proscenium arch, velvet tiered seating, and cutting-edge stage machinery.",
                "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1000&q=80",
                "Diamond Royal Box, Orchestra Pit, Acoustic Shell, VIP Cocktail Bar"
        );

        Venue hall = new Venue(
                "Symphony Pavilion & Film Arena",
                "250 Arts District Walk",
                "Chicago",
                "IL",
                "60601",
                "CONCERT_HALL",
                80,
                "END_STAGE",
                "State-of-the-art concert hall optimized for cinematic orchestral scores, world premieres, and international film festivals.",
                "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1000&q=80",
                "4K Laser Projection, Orchestra Riser, Press Media Room, Green Rooms"
        );

        venueRepository.saveAll(Arrays.asList(arena, theater, hall));

        // 2. Create Sections and Seats for Starlight Grand Amphitheatre
        // VIP Section (Front rows)
        Section vipSec = new Section(arena, "Diamond VIP Pit", "VIP", 1, 240.0, "#f59e0b", 3, 8);
        // Orchestra Section
        Section orchSec = new Section(arena, "Orchestra Stalls", "ORCHESTRA", 2, 140.0, "#8b5cf6", 4, 10);
        // Mezzanine Section
        Section mezSec = new Section(arena, "Royal Mezzanine", "MEZZANINE", 3, 85.0, "#3b82f6", 3, 10);
        // Balcony Section
        Section balcSec = new Section(arena, "Starlight Balcony", "BALCONY", 4, 45.0, "#10b981", 2, 13);

        sectionRepository.saveAll(Arrays.asList(vipSec, orchSec, mezSec, balcSec));

        // Generate seats for sections
        List<Seat> allSeats = new ArrayList<>();
        allSeats.addAll(generateSeatsForSection(vipSec, Arrays.asList("A", "B", "C"), 8, "VIP", 1.25));
        allSeats.addAll(generateSeatsForSection(orchSec, Arrays.asList("D", "E", "F", "G"), 10, "STANDARD", 1.1));
        allSeats.addAll(generateSeatsForSection(mezSec, Arrays.asList("H", "J", "K"), 10, "STANDARD", 1.0));
        allSeats.addAll(generateSeatsForSection(balcSec, Arrays.asList("L", "M"), 13, "STANDARD", 0.9));

        // Designate some accessible and press seats
        allSeats.get(0).setSeatType("VIP");
        allSeats.get(1).setSeatType("VIP");
        allSeats.get(24).setSeatType("ACCESSIBLE");
        allSeats.get(25).setSeatType("ACCESSIBLE");
        allSeats.get(40).setSeatType("MEDIA_PRESS");
        allSeats.get(41).setSeatType("MEDIA_PRESS");

        seatRepository.saveAll(allSeats);

        // Sections for Metropolis Broadway Center
        Section orchBrdwy = new Section(theater, "Prime Stalls", "ORCHESTRA", 1, 195.0, "#ec4899", 4, 10);
        Section dressCircle = new Section(theater, "Dress Circle", "MEZZANINE", 2, 120.0, "#6366f1", 3, 10);
        Section upperCircle = new Section(theater, "Upper Circle", "BALCONY", 3, 65.0, "#06b6d4", 3, 10);
        sectionRepository.saveAll(Arrays.asList(orchBrdwy, dressCircle, upperCircle));

        List<Seat> theaterSeats = new ArrayList<>();
        theaterSeats.addAll(generateSeatsForSection(orchBrdwy, Arrays.asList("A", "B", "C", "D"), 10, "VIP", 1.2));
        theaterSeats.addAll(generateSeatsForSection(dressCircle, Arrays.asList("E", "F", "G"), 10, "STANDARD", 1.0));
        theaterSeats.addAll(generateSeatsForSection(upperCircle, Arrays.asList("H", "J", "K"), 10, "STANDARD", 0.85));
        seatRepository.saveAll(theaterSeats);

        // 3. Create Events (Media & Entertainment themes)
        Event e1 = new Event(
                "Coldplay: Music of the Spheres Spectacular",
                "Coldplay",
                "ROCK_POP",
                "The world-renowned British rock band brings their electrifying, visually stunning world tour with stadium fireworks, LED wristbands, kinetic dance floors, and breathtaking audio.",
                arena,
                LocalDateTime.now().plusDays(12).withHour(20).withMinute(0),
                "18:30",
                160,
                "All Ages",
                "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80",
                "ON_SALE",
                "VIP Backstage Tour, Holographic Laminate Pass, Exclusive Eco-friendly Merch Pack",
                120.0
        );

        Event e2 = new Event(
                "Hans Zimmer Live: Hollywood Film Symphonies",
                "Hans Zimmer & The Hollywood Symphony",
                "FILM_SCORE",
                "Experience the legendary composer performing majestic suites from Interstellar, Inception, Dune, Gladiator, and The Dark Knight with live choir, orchestra, and rock ensemble.",
                arena,
                LocalDateTime.now().plusDays(20).withHour(19).withMinute(30),
                "18:00",
                180,
                "10+",
                "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
                "ON_SALE",
                "Pre-show Q&A with Music Arrangers, Signed Collector's Vinyl, Private VIP Lounge Entry",
                150.0
        );

        Event e3 = new Event(
                "Hamilton: Broadway Masterpiece Special",
                "Lin-Manuel Miranda Ensemble",
                "BROADWAY",
                "The Pulitzer Prize and Tony Award-winning theatrical phenomenon blending hip-hop, jazz, R&B, and Broadway storytelling in an unforgettable live presentation.",
                theater,
                LocalDateTime.now().plusDays(7).withHour(19).withMinute(0),
                "17:30",
                175,
                "12+",
                "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
                "ON_SALE",
                "Royal Box Seating, Cast Meet-and-Greet, Complimentary Champagne and Program",
                180.0
        );

        Event e4 = new Event(
                "Tribeca Media Gala: Red Carpet Premiere",
                "World Film Directors Guild",
                "FILM_FESTIVAL",
                "Exclusive red carpet film festival premiere and celebrity gala screening followed by director panel discussion and press conference.",
                arena,
                LocalDateTime.now().plusDays(35).withHour(18).withMinute(0),
                "16:30",
                210,
                "16+",
                "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
                "UPCOMING",
                "Red Carpet Pass, Afterparty Access at The Sky Pavilion, VIP Gift Hamper",
                95.0
        );

        eventRepository.saveAll(Arrays.asList(e1, e2, e3, e4));

        // 4. Create Initial Seed Bookings & Sold Tickets for realistic analytics
        createSeedBooking(e1, allSeats.get(0), "Victoria Sterling", "victoria.sterling@hollywoodmedia.com", "+1-310-555-0199", "CREDIT_CARD", true);
        createSeedBooking(e1, allSeats.get(1), "Marcus Vance", "marcus.v@entertainmentpro.com", "+1-212-555-0144", "VIP_CONCIERGE", true);
        createSeedBooking(e1, allSeats.get(2), "Emily Chen", "emily.chen@soundtrackdaily.org", "+1-415-555-0182", "APPLE_PAY", false);
        createSeedBooking(e1, allSeats.get(3), "David Ross", "david.ross@cinemafan.com", "+1-312-555-0112", "CREDIT_CARD", false);
        createSeedBooking(e1, allSeats.get(10), "Sophia Patel", "sophia.p@mediastream.net", "+1-206-555-0176", "CREDIT_CARD", false);
        createSeedBooking(e1, allSeats.get(11), "Liam Gallagher", "liam.g@rockchronicle.co.uk", "+1-617-555-0133", "CREDIT_CARD", false);
        createSeedBooking(e2, allSeats.get(4), "Alexander Cruz", "a.cruz@filmmakersguild.org", "+1-310-555-0190", "CREDIT_CARD", true);
        createSeedBooking(e2, allSeats.get(5), "Chloe Dupont", "chloe@parismusicfest.fr", "+1-212-555-0168", "VIP_CONCIERGE", true);

        System.out.println("VenueVista Media & Entertainment sample data initialized successfully!");
    }

    private void createSeedBooking(Event event, Seat seat, String name, String email, String phone, String paymentMethod, boolean vip) {
        String ref = "VV-" + (100000 + new Random().nextInt(900000)) + "-" + seat.getId();
        double price = seat.getSection().getBasePrice() * seat.getPriceMultiplier();
        if (vip) price += 50.0;
        price = Math.round(price * 100.0) / 100.0;

        Booking booking = new Booking(
                ref, name, email, phone, event, LocalDateTime.now().minusDays(new Random().nextInt(5)),
                price, "PAID", paymentMethod, "VENUEVISTA|REF:" + ref + "|EVT:" + event.getId()
        );

        Ticket ticket = new Ticket(
                booking, event, seat, "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                seat.getSeatType(), price, "BAR-" + System.currentTimeMillis() + "-" + seat.getId(),
                vip ? "VIP Lounge + FastTrack" : "Standard Entry"
        );
        booking.setTickets(Collections.singletonList(ticket));

        bookingRepository.save(booking);

        seat.setStatus("BOOKED");
        seatRepository.save(seat);
    }

    private List<Seat> generateSeatsForSection(Section section, List<String> rowLabels, int seatsPerRow, String defaultType, double multiplier) {
        List<Seat> seats = new ArrayList<>();
        for (String row : rowLabels) {
            for (int seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
                seats.add(new Seat(section, row, seatNum, defaultType, "AVAILABLE", multiplier));
            }
        }
        return seats;
    }
}

-- ===================================================================
-- VenueVista: EventPro Ticketing & Venue Management
-- Oracle Database 19c/21c/23c Native DDL Schema Script
-- ===================================================================

-- 1. VENUES TABLE
CREATE TABLE venues (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR2(150) NOT NULL,
    address VARCHAR2(200) NOT NULL,
    city VARCHAR2(100) NOT NULL,
    state VARCHAR2(50),
    postal_code VARCHAR2(20),
    venue_type VARCHAR2(50) DEFAULT 'ARENA',
    total_capacity NUMBER(10) NOT NULL,
    stage_type VARCHAR2(50) DEFAULT 'END_STAGE',
    description VARCHAR2(1000),
    image_url VARCHAR2(500),
    facilities VARCHAR2(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. SECTIONS TABLE
CREATE TABLE sections (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    venue_id NUMBER(19) NOT NULL,
    name VARCHAR2(100) NOT NULL,
    category VARCHAR2(50) NOT NULL, -- VIP, ORCHESTRA, MEZZANINE, BALCONY
    tier_level NUMBER(2) NOT NULL,
    base_price NUMBER(10,2) NOT NULL,
    color_code VARCHAR2(20),
    row_count NUMBER(5) NOT NULL,
    seats_per_row NUMBER(5) NOT NULL,
    CONSTRAINT fk_sections_venue FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);

-- 3. SEATS TABLE
CREATE TABLE seats (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    section_id NUMBER(19) NOT NULL,
    row_label VARCHAR2(10) NOT NULL,
    seat_number NUMBER(5) NOT NULL,
    seat_type VARCHAR2(30) DEFAULT 'STANDARD', -- VIP, STANDARD, ACCESSIBLE, MEDIA_PRESS
    status VARCHAR2(30) DEFAULT 'AVAILABLE',   -- AVAILABLE, RESERVED, BOOKED, BLOCKED
    price_multiplier NUMBER(5,2) DEFAULT 1.0,
    reserved_until TIMESTAMP,
    CONSTRAINT fk_seats_section FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

-- 4. EVENTS TABLE (Media and Entertainment)
CREATE TABLE events (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR2(200) NOT NULL,
    performer VARCHAR2(100) NOT NULL,
    genre VARCHAR2(50) NOT NULL, -- ROCK_POP, FILM_SCORE, BROADWAY, FILM_FESTIVAL, COMEDY
    description VARCHAR2(2000),
    venue_id NUMBER(19) NOT NULL,
    event_date TIMESTAMP NOT NULL,
    doors_open_time VARCHAR2(20),
    duration_minutes NUMBER(5) NOT NULL,
    age_restriction VARCHAR2(20),
    poster_url VARCHAR2(500),
    banner_url VARCHAR2(500),
    status VARCHAR2(30) DEFAULT 'ON_SALE', -- UPCOMING, ON_SALE, SOLD_OUT, COMPLETED
    vip_perks VARCHAR2(500),
    base_ticket_price NUMBER(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_events_venue FOREIGN KEY (venue_id) REFERENCES venues(id)
);

-- 5. BOOKINGS TABLE
CREATE TABLE bookings (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_reference VARCHAR2(60) NOT NULL UNIQUE,
    customer_name VARCHAR2(120) NOT NULL,
    customer_email VARCHAR2(120) NOT NULL,
    customer_phone VARCHAR2(30),
    event_id NUMBER(19) NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    total_amount NUMBER(10,2) NOT NULL,
    payment_status VARCHAR2(30) DEFAULT 'PAID', -- PAID, PENDING, REFUNDED
    payment_method VARCHAR2(40) DEFAULT 'CREDIT_CARD',
    qr_code_data VARCHAR2(500),
    CONSTRAINT fk_bookings_event FOREIGN KEY (event_id) REFERENCES events(id)
);

-- 6. TICKETS TABLE
CREATE TABLE tickets (
    id NUMBER(19) GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id NUMBER(19) NOT NULL,
    event_id NUMBER(19) NOT NULL,
    seat_id NUMBER(19) NOT NULL,
    ticket_number VARCHAR2(60) NOT NULL UNIQUE,
    tier VARCHAR2(30) NOT NULL,
    price NUMBER(10,2) NOT NULL,
    barcode VARCHAR2(80) NOT NULL,
    is_checked_in NUMBER(1) DEFAULT 0 NOT NULL,
    check_in_time TIMESTAMP,
    special_access VARCHAR2(200),
    CONSTRAINT fk_tickets_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_event FOREIGN KEY (event_id) REFERENCES events(id),
    CONSTRAINT fk_tickets_seat FOREIGN KEY (seat_id) REFERENCES seats(id)
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX idx_seats_section ON seats(section_id);
CREATE INDEX idx_events_venue ON events(venue_id);
CREATE INDEX idx_bookings_email ON bookings(customer_email);
CREATE INDEX idx_tickets_event ON tickets(event_id);
CREATE INDEX idx_tickets_booking ON tickets(booking_id);

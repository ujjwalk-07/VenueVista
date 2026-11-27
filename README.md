# VenueVista: EventPro Ticketing & Venue Management
### Full Stack Enterprise System for Media & Entertainment

> **Domain:** Media and Entertainment  
> **Tech Stack:** Java 25, Spring Boot 4, Angular 19, Oracle Database 19c/21c/23c (with embedded H2 Oracle-compatibility mode for zero-install instant startup), Hibernate JPA, RESTful API.

---

## 🌟 Overview & Features

**VenueVista: EventPro** is a fullstack entertainment ticketing and venue management platform engineered for arena tours, acoustic amphitheatres, Broadway theater runs, and red-carpet film festivals.

### 🎭 Media & Entertainment Industry Modules:
1. **Interactive SVG Seating Chart**:
   - Visual stage layouts with curved amphitheatre and proscenium orientations.
   - Dynamic seating tiers: Diamond VIP Pit, Orchestra Stalls, Royal Mezzanine, Starlight Balcony.
   - Real-time seat status tracking: `AVAILABLE`, `SELECTED`, `RESERVED`, `BOOKED`.
   - Special designations for VIP Lounges, Wheelchair Accessible seating (`♿`), and Press/Media Gallery.
   - Interactive hover tooltips and dynamic price calculation based on section base rates and seat row multipliers.
2. **Ticket Sales & Booking Flow**:
   - Rapid multi-seat reservation (up to 8 seats per booking).
   - Temporary seat locking countdown (5-minute expiration hold).
   - VIP experience add-ons (champagne reception, backstage tours, commemorative passes).
   - Simulated payment gateways: Credit/Debit Card, Apple Pay, and VIP Concierge Billing.
3. **Digital VIP Boarding Passes & Gate Scanner**:
   - Digital tickets formatted with perforated edge styling, customer metadata, and tier badges.
   - High-contrast visual QR codes and unique barcodes for turnstile validation.
   - Integrated Gate Scanner tool for venue staff to verify tickets and log gate check-ins in real-time.
4. **Sales & Box Office Analytics**:
   - Executive BI dashboard tracking Total Gross Box Office Revenue, Total Tickets Sold, and Occupancy Rate %.
   - Revenue breakdown across entertainment sectors (Rock & Pop, Film Scores, Broadway, Film Festivals).
   - Sales volume distribution by seating tier.
   - Production leaderboard with real-time occupancy progress meters.
   - One-click CSV Box Office Report export.
5. **Venue & Facility Architecture Manager**:
   - Comprehensive venue profiles (Amphitheatre, Theater, Concert Hall).
   - Architectural stage orientation (Thrust Stage, Proscenium, End Stage).
   - Amenity tracking (Dolby Atmos Surround, VIP Skybox, Acoustic Shell, ADA Ramps).

---

## 🏗️ System Architecture

```
VenueVista/
├── backend/                                   # Spring Boot 4 REST Backend
│   ├── pom.xml                                # Maven build with Oracle JDBC & H2
│   ├── mvnw / mvnw.cmd                        # Maven wrapper (Zero installation required)
│   ├── src/main/java/com/venuevista/
│   │   ├── VenueVistaApplication.java         # Main application entry point
│   │   ├── model/                             # JPA Entities (Venue, Section, Seat, Event, Booking, Ticket)
│   │   ├── repository/                        # Spring Data JPA repositories
│   │   ├── service/                           # Business logic (Seating, Booking, Analytics, Venues, Events)
│   │   ├── controller/                        # REST Controllers (/api/venues, /api/events, /api/seating, /api/bookings, /api/analytics)
│   │   ├── dto/                               # Data transfer objects
│   │   └── config/
│   │       └── DataInitializer.java           # Automatic sample data seeder on boot
│   └── src/main/resources/
│       ├── application.properties             # Default profile: H2 in Oracle Compatibility Mode
│       ├── application-oracle.properties      # Production profile for native Oracle DB (XE, 19c, 21c, 23c)
│       └── schema-oracle.sql                  # Native Oracle DDL script with Sequences & Constraints
├── frontend/                                  # Angular 19 Standalone Application
│   ├── src/app/
│   │   ├── components/
│   │   │   ├── navbar/                        # Navigation header with cart badge
│   │   │   ├── event-list/                    # Discovery catalog with genre filters
│   │   │   ├── seating-chart/                 # Interactive visual seat picker & cart drawer
│   │   │   ├── checkout/                      # Billing form, payment tabs & booking dispatch
│   │   │   ├── ticket-confirmation/           # Digital boarding pass with QR/barcode
│   │   │   ├── analytics-dashboard/           # Box office revenue & occupancy charts
│   │   │   ├── venue-manager/                 # Venue stage layouts & facility specs
│   │   │   └── check-in-scanner/              # Gate turnstile scanner tool
│   │   ├── services/                          # ApiService (with graceful fallbacks) & CartService
│   │   └── models/                            # TypeScript domain interfaces
│   └── src/styles.css                         # Dark-luxe glassmorphic design system
├── run-backend.bat                            # Double-click script to launch backend
├── run-frontend.bat                           # Double-click script to launch frontend
├── run-all.bat                                # Double-click script to launch both simultaneously
└── README.md
```

---

## 🚀 How to Run the Application

### Option A: One-Click Quick Launch
Double-click `run-all.bat` inside `C:\Users\ujjwa\Desktop\VenueVista`.  
This will open two terminal windows: one running the Spring Boot backend on port 8080 and one running the Angular frontend on port 4200.

---

### Option B: Manual Command Line Launch

#### 1. Start the Spring Boot Backend
Open a terminal in `backend/`:
```powershell
cd C:\Users\ujjwa\Desktop\VenueVista\backend
.\mvnw.cmd spring-boot:run
```
- **Backend API:** `http://localhost:8080/api/events`
- **H2 Console (Oracle Mode):** `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:mem:venuevistadb`
  - Username: `venuevista`
  - Password: `venuevista123`

#### 2. Start the Angular Frontend
Open a second terminal in `frontend/`:
```powershell
cd C:\Users\ujjwa\Desktop\VenueVista\frontend
npm start
```
- **Frontend URL:** `http://localhost:4200`

---

## 🗄️ Oracle Database Integration

The system comes pre-configured with **dual database profiles**:

1. **Default Profile (`dev`):**
   Runs embedded H2 in Oracle Compatibility Mode (`MODE=Oracle;DEFAULT_NULL_ORDERING=HIGH`).
   Allows immediate zero-configuration execution on any computer without requiring an Oracle database instance.

2. **Native Oracle Profile (`oracle`):**
   To connect to a live Oracle Database 19c / 21c / 23c XE:
   - Configure credentials in [application-oracle.properties](file:///C:/Users/ujjwa/Desktop/VenueVista/backend/src/main/resources/application-oracle.properties).
   - Execute the native schema script: [schema-oracle.sql](file:///C:/Users/ujjwa/Desktop/VenueVista/backend/src/main/resources/schema-oracle.sql).
   - Launch with Oracle profile:
     ```powershell
     .\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=oracle
     ```

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/events` | List all entertainment productions (with optional `?genre=` or `?status=`) |
| `GET` | `/api/events/{id}` | Get detailed event metadata |
| `GET` | `/api/venues` | List all venues and architectural stage specs |
| `GET` | `/api/seating/events/{eventId}` | Fetch live interactive seating chart layout and booked status |
| `POST` | `/api/seating/lock` | Temporarily hold seats during checkout (5-minute expiration) |
| `POST` | `/api/seating/release` | Release held seats if booking canceled |
| `POST` | `/api/bookings` | Create ticket booking, calculate fees, assign barcodes |
| `GET` | `/api/bookings/{reference}` | Retrieve booking receipt and digital passes |
| `POST` | `/api/bookings/check-in` | Scan ticket barcode at gate turnstiles |
| `GET` | `/api/analytics/summary` | Aggregate box office revenues, occupancy %, and tier statistics |
